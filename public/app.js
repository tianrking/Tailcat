"use strict";

const element = (id) => document.getElementById(id);
const form = element("connection");
const fields = element("fields");
const address = element("address");
const username = element("username");
const fingerprint = element("fingerprint");
const port = element("port");
const mode = element("auth");
const password = element("password");
const sshKey = element("ssh-key");
const nodeKey = element("node-key");
const passphrase = element("passphrase");
const formNote = element("form-note");
const terminalCard = document.querySelector(".terminal-card");
const idle = element("idle");
const keyboard = element("terminal-keys");
const encoder = new TextEncoder();
const addressPattern = /^tc[A-Za-z0-9_-]+$/;
const fingerprintPattern = /^SHA256:[A-Za-z0-9+/]{43}$/;
const maxKeySize = 128 * 1024;
let session;
let fitFrame;

const term = new Terminal({
  theme: {
    background: "#141324",
    foreground: "#ede8fa",
    cursor: "#cbb5ff",
    selectionBackground: "#513c7d",
  },
  fontFamily: '"Cascadia Code", Consolas, "Liberation Mono", monospace',
  fontSize: 14,
  lineHeight: 1.22,
  cursorBlink: true,
  scrollback: 3000,
  disableStdin: true,
});
const fit = new FitAddon.FitAddon();
term.loadAddon(fit);
term.open(element("terminal"));

function label(target, key, detail = "") {
  target.dataset.message = key;
  target.dataset.detail = detail;
  target.textContent = key ? t(key, detail) : "";
  if (target.id === "state-text") element("state").title = target.textContent;
}

function setState(code, key) {
  element("state").dataset.state = code;
  label(element("state-text"), key);
}

function validationError(field, key) {
  field.setCustomValidity(t(key));
  label(formNote, key);
  field.reportValidity();
}

function readProfile() {
  const profile = {
    addr: address.value.trim(),
    user: username.value.trim(),
    port: port.valueAsNumber,
    fingerprint: fingerprint.value.trim(),
    auth: mode.value,
  };
  const checks = [
    [address, addressPattern.test(profile.addr), "needAddress"],
    [username, Boolean(profile.user), "needUser"],
    [port, Number.isInteger(profile.port) && profile.port >= 1 && profile.port <= 65535, "needPort"],
    [fingerprint, fingerprintPattern.test(profile.fingerprint), "needFingerprint"],
  ];
  for (const [field, valid, key] of checks) {
    field.setCustomValidity("");
    if (!valid) {
      validationError(field, key);
      return undefined;
    }
  }
  return profile;
}

for (const field of [address, username, port, fingerprint, sshKey, nodeKey, password, passphrase]) {
  field.addEventListener("input", () => {
    field.setCustomValidity("");
    label(formNote, "");
  });
}

function refreshAuthentication() {
  const passwordMode = mode.value === "password";
  element("key-fields").hidden = passwordMode;
  element("passphrase-fields").hidden = passwordMode;
  element("password-fields").hidden = !passwordMode;
  password.disabled = !passwordMode;
  sshKey.disabled = passwordMode;
  passphrase.disabled = passwordMode;
}

mode.addEventListener("change", () => {
  password.value = "";
  passphrase.value = "";
  label(formNote, "");
  refreshAuthentication();
});

function refreshFiles() {
  element("ssh-name").textContent = sshKey.files[0]?.name ?? t("chooseKey");
  element("node-name").textContent = nodeKey.files[0]?.name ?? t("chooseNode");
}
for (const picker of [sshKey, nodeKey]) picker.addEventListener("change", refreshFiles);

function readInvite() {
  const invite = new URLSearchParams(location.hash.slice(1));
  if (!invite.has("tc")) return;
  history.replaceState(history.state, "", location.pathname + location.search);
  if (session) {
    label(formNote, "activeInvite");
    return;
  }
  const addr = invite.get("tc");
  const user = invite.get("u") ?? "";
  const hash = invite.get("fp") ?? "";
  const number = Number(invite.get("p") ?? "22");
  const auth = invite.get("m") ?? "key";
  if (addr.length <= 8192 && addressPattern.test(addr) && user.trim() && user.length <= 128 &&
      fingerprintPattern.test(hash) && Number.isInteger(number) && number >= 1 && number <= 65535 &&
      ["key", "password"].includes(auth)) {
    address.value = addr;
    username.value = user;
    fingerprint.value = hash;
    port.value = number;
    mode.value = auth;
    password.value = "";
    passphrase.value = "";
    sshKey.value = "";
    nodeKey.value = "";
    for (const field of [address, username, fingerprint, port, password, sshKey, nodeKey]) field.setCustomValidity("");
    refreshFiles();
    refreshAuthentication();
    label(formNote, "inviteLoaded");
  } else {
    label(formNote, "badInvite");
  }
}
readInvite();
window.addEventListener("hashchange", readInvite);

const showAddress = element("show-address");
function reflectAddress() {
  const revealed = address.type === "text";
  showAddress.textContent = t(revealed ? "hide" : "show");
  showAddress.setAttribute("aria-label", t(revealed ? "hideAddress" : "showAddress"));
  showAddress.setAttribute("aria-pressed", String(revealed));
}
showAddress.addEventListener("click", () => {
  address.type = address.type === "password" ? "text" : "password";
  reflectAddress();
});

const copyDialog = element("copy-dialog");
const manualLink = element("manual-link");
copyDialog.addEventListener("close", () => { manualLink.value = ""; });
element("copy").addEventListener("click", async () => {
  const profile = readProfile();
  if (!profile) return;
  const url = new URL(location.pathname, location.origin);
  url.hash = new URLSearchParams({
    tc: profile.addr,
    u: profile.user,
    p: profile.port,
    fp: profile.fingerprint,
    m: profile.auth,
  }).toString();
  try {
    await navigator.clipboard.writeText(url.href);
    label(formNote, "copiedLink");
  } catch {
    manualLink.value = url.href;
    copyDialog.showModal();
    manualLink.select();
  }
});

function finish(current, key, { failed = false, graceful = false, detail = "" } = {}) {
  if (current !== session) return;
  session = undefined;
  window.clearTimeout(current.timeout);
  if (graceful && current.worker) {
    current.worker.postMessage({ type: "close" });
    window.setTimeout(() => current.worker.terminate(), 600);
  } else {
    current.worker?.terminate();
  }
  fields.disabled = false;
  element("connect").disabled = false;
  element("copy").disabled = false;
  element("disconnect").hidden = true;
  element("clear").disabled = !current.connected;
  keyboard.hidden = true;
  term.options.disableStdin = true;
  setState(failed ? "error" : "idle", failed ? "failed" : "idleState");
  label(formNote, key, detail);
  if (!current.connected) {
    idle.hidden = false;
    label(element("idle-title"), failed ? "failed" : "idleTitle");
    label(element("idle-description"), key, detail);
  }
}

function handleWorker(current, msg) {
  if (current !== session) return;
  switch (msg.type) {
    case "stage":
      setState("busy", msg.detail);
      label(element("idle-description"), msg.detail);
      break;
    case "connected":
      window.clearTimeout(current.timeout);
      current.connected = true;
      idle.hidden = true;
      keyboard.hidden = false;
      term.options.disableStdin = false;
      element("clear").disabled = false;
      setState("connected", "connected");
      fit.fit();
      current.worker.postMessage({ type: "resize", cols: term.cols, rows: term.rows });
      if (window.matchMedia("(max-width: 760px)").matches) {
        terminalCard.scrollIntoView({ block: "start" });
      } else {
        term.focus();
      }
      break;
    case "output":
      term.write(msg.data, () => {
        if (current === session) current.worker.postMessage({ type: "ack" });
      });
      break;
    case "failure": {
      const key = msg.code || "sessionFailed";
      finish(current, key, { failed: true, detail: msg.detail });
      if (["passphraseNeeded", "invalidKey", "invalidNodeKey"].includes(key)) {
        element("advanced").open = true;
        if (key === "passphraseNeeded") passphrase.focus();
      }
      break;
    }
    case "exit-status":
      current.exitStatus = msg.detail;
      break;
    case "ended":
      finish(current, current.exitStatus ? "exited" : "ended", { detail: current.exitStatus });
      break;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (session) return;
  const profile = readProfile();
  if (!profile) return;
  const isPassword = profile.auth === "password";
  const identityFile = isPassword ? undefined : sshKey.files[0];
  const nodeFile = nodeKey.files[0];
  if (isPassword && !password.value) return validationError(password, "passwordNeeded");
  if (!isPassword && !identityFile) return validationError(sshKey, "needKey");
  if (identityFile?.size > maxKeySize) return validationError(sshKey, "keySize");
  if (nodeFile?.size > maxKeySize) {
    element("advanced").open = true;
    return validationError(nodeKey, "keySize");
  }
  if (navigator.onLine === false) {
    label(formNote, "offline");
    return;
  }

  const current = { connected: false };
  session = current;
  let unlock = isPassword ? "" : passphrase.value;
  let secret = isPassword ? password.value : "";
  passphrase.value = "";
  password.value = "";
  fields.disabled = true;
  element("connect").disabled = true;
  element("copy").disabled = true;
  element("disconnect").hidden = false;
  element("clear").disabled = true;
  label(formNote, "");
  idle.hidden = false;
  label(element("idle-title"), "connecting");
  label(element("idle-description"), "loading");
  setState("busy", "loading");
  term.reset();
  fit.fit();
  current.timeout = window.setTimeout(() => finish(current, "timeout", { failed: true }), 90000);
  try {
    const keys = await Promise.all([identityFile?.arrayBuffer(), nodeFile?.arrayBuffer()]);
    if (current !== session) {
      for (const bytes of keys) if (bytes) new Uint8Array(bytes).fill(0);
      return;
    }
    const privateKey = new Uint8Array(keys[0] ?? 0);
    const tunnelKey = new Uint8Array(keys[1] ?? 0);
    const worker = new Worker("ssh-worker.js");
    current.worker = worker;
    worker.onmessage = (event) => handleWorker(current, event.data);
    worker.onerror = () => finish(current, "engineLoadFailed", { failed: true });
    worker.postMessage({
      type: "start",
      ...profile,
      cols: term.cols,
      rows: term.rows,
      privateKey,
      nodeKey: tunnelKey,
      passphrase: unlock,
      password: secret,
    }, [privateKey.buffer, tunnelKey.buffer]);
  } catch {
    finish(current, "readFailed", { failed: true });
  } finally {
    unlock = "";
    secret = "";
  }
});

function sendInput(bytes) {
  if (session?.connected) session.worker.postMessage({ type: "input", data: bytes }, [bytes.buffer]);
}
term.onData((data) => sendInput(encoder.encode(data)));
term.onBinary((data) => sendInput(Uint8Array.from(data, (byte) => byte.charCodeAt(0))));
term.onResize(({ cols, rows }) => {
  if (session?.connected) session.worker.postMessage({ type: "resize", cols, rows });
});
new ResizeObserver(() => {
  cancelAnimationFrame(fitFrame);
  fitFrame = requestAnimationFrame(() => fit.fit());
}).observe(element("terminal"));

const keys = { tab: "\t", esc: "\x1b", interrupt: "\x03", enter: "\r" };
const arrows = { up: "A", down: "B", right: "C", left: "D" };
for (const button of keyboard.querySelectorAll("[data-key]")) {
  button.addEventListener("click", () => {
    if (!session?.connected) return;
    const key = button.dataset.key;
    const sequence = keys[key] ?? ("\x1b" + (term.modes.applicationCursorKeysMode ? "O" : "[") + arrows[key]);
    term.input(sequence, true);
    term.focus();
  });
}

element("clear").addEventListener("click", () => term.clear());
element("disconnect").addEventListener("click", () => {
  if (session) finish(session, session.connected ? "disconnected" : "canceled", { graceful: true });
});
window.addEventListener("offline", () => {
  if (session) finish(session, "offline", { failed: true, graceful: true });
});

const expand = element("expand");
function reflectFullscreen() {
  const expanded = document.fullscreenElement === terminalCard || terminalCard.classList.contains("expanded");
  expand.textContent = t(expanded ? "leaveFullscreen" : "fullscreen");
  expand.setAttribute("aria-pressed", String(expanded));
}
expand.addEventListener("click", async () => {
  if (terminalCard.classList.contains("expanded")) terminalCard.classList.remove("expanded");
  else if (document.fullscreenElement === terminalCard) await document.exitFullscreen();
  else {
    try {
      await terminalCard.requestFullscreen();
    } catch {
      terminalCard.classList.add("expanded");
    }
  }
  reflectFullscreen();
});
document.addEventListener("fullscreenchange", reflectFullscreen);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && terminalCard.classList.contains("expanded")) {
    terminalCard.classList.remove("expanded");
    reflectFullscreen();
  }
});

for (const button of document.querySelectorAll("[data-guide]")) {
  button.addEventListener("click", () => element("guide").showModal());
}
const guideNote = element("guide-note");
for (const button of document.querySelectorAll("[data-copy-command]")) {
  button.addEventListener("click", async () => {
    const source = element(button.dataset.copyCommand);
    try {
      await navigator.clipboard.writeText(source.textContent);
      label(guideNote, "copiedCommand");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      label(guideNote, "selectCommand");
    }
  });
}
window.addEventListener("pagehide", () => {
  if (session) finish(session, "disconnected");
  password.value = "";
  passphrase.value = "";
  manualLink.value = "";
});

function refreshLanguage() {
  translatePage();
  for (const target of document.querySelectorAll("[data-message]")) {
    label(target, target.dataset.message, target.dataset.detail);
  }
  reflectAddress();
  refreshFiles();
  reflectFullscreen();
}
const languagePicker = element("language");
languagePicker.value = language;
languagePicker.addEventListener("change", () => {
  language = languagePicker.value;
  try { localStorage.setItem("tailcat-language", language); } catch {}
  refreshLanguage();
});

setState("idle", "idleState");
label(element("idle-title"), "idleTitle");
label(element("idle-description"), "idleHelp");
refreshAuthentication();
refreshLanguage();
