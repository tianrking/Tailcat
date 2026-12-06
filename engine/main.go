package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"slices"
	"strings"
	"sync/atomic"
	"syscall/js"
	"time"

	"github.com/tailscale/tailcat"
	"golang.org/x/crypto/ssh"
	"tailscale.com/types/key"
	"tailscale.com/types/logger"
)

type dimensions struct{ cols, rows int }

type connectionError struct {
	code   string
	detail string
}

func (e *connectionError) Error() string { return e.code }

type terminal struct {
	ctx context.Context
	ack chan struct{}
}

func send(kind, detail string) {
	js.Global().Call("postMessage", map[string]any{"type": kind, "detail": detail})
}

func sendFailure(err error) {
	var failure *connectionError
	if !errors.As(err, &failure) {
		failure = &connectionError{code: "sessionFailed"}
	}
	js.Global().Call("postMessage", map[string]any{
		"type": "failure", "code": failure.code, "detail": failure.detail,
	})
}

func (t *terminal) Write(data []byte) (int, error) {
	written := 0
	for len(data) > 0 {
		size := min(len(data), 16384)
		chunk := js.Global().Get("Uint8Array").New(size)
		js.CopyBytesToJS(chunk, data[:size])
		js.Global().Call("postMessage", map[string]any{"type": "output", "data": chunk})
		select {
		case <-t.ack:
			written += size
			data = data[size:]
		case <-t.ctx.Done():
			return written, t.ctx.Err()
		}
	}
	return written, nil
}

func main() {
	start := js.FuncOf(func(_ js.Value, args []js.Value) any {
		go func() {
			if err := connect(args[0]); err != nil {
				sendFailure(err)
				return
			}
			send("ended", "")
		}()
		return nil
	})
	js.Global().Set("startSSH", start)
	js.Global().Call("engineReady")
	select {}
}

func connect(opts js.Value) error {
	var auth ssh.AuthMethod
	if opts.Get("auth").String() == "password" {
		password := opts.Get("password").String()
		opts.Set("password", "")
		if password == "" {
			return &connectionError{code: "passwordNeeded"}
		}
		auth = ssh.Password(password)
	} else {
		signer, err := readSigner(opts)
		if err != nil {
			return err
		}
		auth = ssh.PublicKeys(signer)
	}
	addr := opts.Get("addr").String()
	if _, err := tailcat.ParseAddr(tailcat.Addr(addr)); err != nil {
		return &connectionError{code: "invalidAddress"}
	}
	port := opts.Get("port").Int()
	expected := opts.Get("fingerprint").String()
	hostAlgorithms := ssh.SupportedAlgorithms().HostKeys
	hostAlgorithms = slices.DeleteFunc(hostAlgorithms, func(name string) bool { return name == ssh.KeyAlgoED25519 })
	config := &ssh.ClientConfig{
		User:              opts.Get("user").String(),
		Auth:              []ssh.AuthMethod{auth},
		HostKeyAlgorithms: append([]string{ssh.KeyAlgoED25519}, hostAlgorithms...),
		HostKeyCallback: func(_ string, _ net.Addr, host ssh.PublicKey) error {
			actual := ssh.FingerprintSHA256(host)
			if actual != expected {
				return &connectionError{code: "hostMismatch", detail: actual}
			}
			return nil
		},
	}
	nodeKey, err := readNodeKey(opts)
	if err != nil {
		return err
	}
	link := &tailcat.Client{
		Server:     tailcat.Addr(addr),
		Key:        nodeKey,
		Logf:       logger.Discard,
		DERPMapURL: tailcat.DefaultDERPMapURL,
	}
	defer link.Close()

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	input := make(chan []byte, 64)
	resizes := make(chan dimensions, 1)
	term := &terminal{ctx: ctx, ack: make(chan struct{}, 1)}
	bridge := js.FuncOf(func(_ js.Value, args []js.Value) any {
		msg := args[0]
		switch msg.Get("type").String() {
		case "close":
			cancel()
		case "input":
			view := msg.Get("data")
			data := make([]byte, view.Length())
			js.CopyBytesToGo(data, view)
			select {
			case input <- data:
				return true
			default:
				return false
			}
		case "resize":
			select {
			case <-resizes:
			default:
			}
			resizes <- dimensions{msg.Get("cols").Int(), msg.Get("rows").Int()}
		case "ack":
			select {
			case term.ack <- struct{}{}:
			default:
			}
		}
		return true
	})
	js.Global().Set("sshBridge", bridge)
	defer func() {
		js.Global().Delete("sshBridge")
		bridge.Release()
	}()

	send("stage", "derpStage")
	dialCtx, finishDial := context.WithTimeout(ctx, 40*time.Second)
	defer finishDial()
	for {
		probe, finishProbe := context.WithTimeout(dialCtx, 4*time.Second)
		_, err = link.Ping(probe)
		finishProbe()
		if err == nil {
			break
		}
		select {
		case <-dialCtx.Done():
			return &connectionError{code: "derpFailed"}
		case <-time.After(250 * time.Millisecond):
		}
	}
	conn, err := link.DialTCPPort(dialCtx, uint16(port))
	if err != nil {
		return &connectionError{code: "portFailed"}
	}
	defer conn.Close()
	stopClose := context.AfterFunc(ctx, func() { conn.Close() })
	defer stopClose()

	send("stage", "sshStage")
	// A timer also bounds connection implementations without native deadlines.
	stopHandshake := time.AfterFunc(18*time.Second, func() { conn.Close() })
	defer stopHandshake.Stop()
	sshConn, channels, requests, err := ssh.NewClientConn(conn, "tailcat", config)
	if err != nil {
		var failure *connectionError
		if errors.As(err, &failure) {
			return failure
		}
		if strings.Contains(err.Error(), "ssh: unable to authenticate") {
			return &connectionError{code: "authFailed"}
		}
		return &connectionError{code: "handshakeFailed"}
	}
	client := ssh.NewClient(sshConn, channels, requests)
	defer client.Close()
	session, err := client.NewSession()
	if err != nil {
		return &connectionError{code: "sessionFailed"}
	}
	defer session.Close()
	stdin, err := session.StdinPipe()
	if err != nil {
		return err
	}
	session.Stdout, session.Stderr = term, term
	cols, rows := opts.Get("cols").Int(), opts.Get("rows").Int()
	if err := session.RequestPty("xterm-256color", rows, cols, ssh.TerminalModes{ssh.ECHO: 1}); err != nil {
		return &connectionError{code: "ptyFailed"}
	}
	if err := session.Shell(); err != nil {
		return &connectionError{code: "shellFailed"}
	}
	stopHandshake.Stop()
	send("connected", "")
	go forwardInput(ctx, stdin, input)
	go resizeTerminal(ctx, session, resizes)
	var heartbeatTimedOut atomic.Bool
	go monitorConnection(ctx, client, conn, &heartbeatTimedOut)
	err = session.Wait()
	cancel()
	if heartbeatTimedOut.Load() {
		return &connectionError{code: "heartbeatTimeout"}
	}
	if err != nil && !errors.Is(err, io.EOF) {
		var exit *ssh.ExitError
		if errors.As(err, &exit) {
			send("exit-status", fmt.Sprint(exit.ExitStatus()))
			return nil
		}
		return &connectionError{code: "connectionLost"}
	}
	return nil
}

func readSigner(opts js.Value) (ssh.Signer, error) {
	data := opts.Get("privateKey")
	pem := make([]byte, data.Length())
	js.CopyBytesToGo(pem, data)
	data.Call("fill", 0)
	defer clear(pem)
	signer, err := ssh.ParsePrivateKey(pem)
	var encrypted *ssh.PassphraseMissingError
	if errors.As(err, &encrypted) {
		if opts.Get("passphrase").String() == "" {
			return nil, &connectionError{code: "passphraseNeeded"}
		}
		passphrase := []byte(opts.Get("passphrase").String())
		opts.Set("passphrase", "")
		defer clear(passphrase)
		signer, err = ssh.ParsePrivateKeyWithPassphrase(pem, passphrase)
	}
	opts.Set("passphrase", "")
	if err != nil {
		return nil, &connectionError{code: "invalidKey"}
	}
	return signer, nil
}

func readNodeKey(opts js.Value) (key.NodePrivate, error) {
	data := opts.Get("nodeKey")
	if data.Length() == 0 {
		return key.NewNode(), nil
	}
	raw := make([]byte, data.Length())
	js.CopyBytesToGo(raw, data)
	data.Call("fill", 0)
	defer clear(raw)
	var identity tailcat.PrivateKey
	if err := json.Unmarshal(raw, &identity); err != nil || identity.Private.IsZero() {
		return key.NodePrivate{}, &connectionError{code: "invalidNodeKey"}
	}
	return identity.Private, nil
}

func forwardInput(ctx context.Context, stdin io.Writer, input <-chan []byte) {
	for {
		select {
		case <-ctx.Done():
			return
		case data := <-input:
			if _, err := stdin.Write(data); err != nil {
				return
			}
		}
	}
}

func resizeTerminal(ctx context.Context, session *ssh.Session, resizes <-chan dimensions) {
	for {
		select {
		case <-ctx.Done():
			return
		case size := <-resizes:
			if err := session.WindowChange(size.rows, size.cols); err != nil {
				return
			}
		}
	}
}

func monitorConnection(ctx context.Context, client *ssh.Client, conn net.Conn, timedOut *atomic.Bool) {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			timer := time.AfterFunc(15*time.Second, func() {
				if ctx.Err() == nil {
					timedOut.Store(true)
					conn.Close()
				}
			})
			// Servers can reject the request. Any reply proves the SSH transport is alive.
			_, _, err := client.SendRequest("keepalive@openssh.com", true, nil)
			timer.Stop()
			if err != nil {
				return
			}
		}
	}
}
