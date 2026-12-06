# Tailcat Console

在手机或电脑的浏览器里，通过 Tailcat 登录自己的服务器。**服务器启动后会打印连接链接。打开链接，提供 SSH 私钥或密码，就能进入远程终端。**

**[打开在线终端](https://tc.w0x7ce.eu/)** · **[下载服务器启动脚本](https://tc.w0x7ce.eu/start-tailcat.py)**

网页支持简体中文、繁體中文、English，以及手机终端快捷键。这个仓库维护 Tailcat Console，底层网络使用 [Tailscale 的 Tailcat 项目](https://github.com/tailscale/tailcat)。

## 快速开始

### 1. 在电脑上准备 SSH 凭据

- **用密钥登录**：在终端或 PowerShell 运行 `ssh-keygen -t ed25519`。保存时选择新路径，避免覆盖已有密钥。把以 `.pub` 结尾的**公钥**交给服务器管理员。没有 `.pub` 后缀的**私钥**留在要发起连接的设备上。已有合适的密钥可以沿用。
- **用密码登录**：准备现有 SSH 服务的用户名和密码。该服务需要允许普通 SSH 密码认证。

### 2. 在服务器上启动 Tailcat

安装 [Tailcat v0.8.0](https://github.com/tailscale/tailcat/releases/tag/v0.8.0) 和 Python 3。将 [start-tailcat.py](public/start-tailcat.py) 放到服务器，在脚本所在目录选择一种方式运行。

#### 方式 A · 用 Tailcat 内置 SSH 和公钥认证

安装 OpenSSL，把第一步的公钥追加到目标系统账号的 `~/.ssh/authorized_keys`，再以该账号运行：

```sh
python3 start-tailcat.py --site https://tc.w0x7ce.eu/
```

脚本会启动 Tailcat 内置 SSH，并沿用该账号的 Tailcat 主机密钥。首次运行时会生成主机密钥。远程 Shell 以运行脚本的系统账号执行。

#### 方式 B · 转发现有 SSH 服务并使用密码认证

确认现有 SSH 服务可通过 `127.0.0.1` 访问，并且该账号允许普通 SSH 密码认证。下例以 Linux 上的 OpenSSH 为例。请把用户名、端口和 Ed25519 主机公钥路径换成实际值。

```sh
python3 start-tailcat.py \
  --site https://tc.w0x7ce.eu/ \
  --ssh-port 22 \
  --host-public-key /etc/ssh/ssh_host_ed25519_key.pub \
  --user your_user
```

脚本会转发至同机的 SSH 服务。SSH 服务负责认证，网页使用指定公钥的指纹验证主机。Tailcat 内置 SSH 使用公钥认证。当前网页支持标准密码认证和公钥认证。需要键盘交互的 MFA 登录超出当前支持范围。

**保留启动脚本运行，复制它在服务器终端打印的完整 HTTPS 链接。** 如果使用临时 Tailcat 地址，服务重启后请使用新打印的链接。启动脚本的其他参数可用 `python3 start-tailcat.py --help` 查看。

### 3. 在电脑或手机上打开链接

1. 打开服务器打印的链接，核对预填的 Tailcat 地址、SSH 用户名、端口、主机指纹与登录方式。
2. 选择对应的私钥文件，或输入 SSH 密码。加密私钥的口令在「高级选项」中填写。
3. 点「连接服务器」。手机可从系统文件选择器选取已保存在设备上的私钥。连接后点终端唤出键盘，底部有 Tab、方向键、Enter 和 Ctrl+C。

如果管理员已经提供了 `tc…` 地址，也可以在网页手动填写。请向管理员索取可信的 **SHA256 主机指纹**。如果 Tailcat 转发的是 OpenSSH，可在服务器用 `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` 查看相应指纹。

## 连接与安全

```text
浏览器中的 SSH 客户端和 Tailcat Wasm → DERP 中继 → 服务器上的 Tailcat → SSH 服务
```

- 静态站点只提供网页和 Wasm。浏览器通过 DERP 连接，无需在手机或电脑安装客户端，也无需向公网开放 SSH 端口。服务器和浏览器都需要能访问所选 DERP 中继。
- 浏览器先验证 SSH 主机指纹，再发送认证凭据。请通过可信渠道核对指纹和分享链接。链接的 URL 片段包含 Tailcat 地址和连接参数。网页读取后会移除地址栏中的片段，私钥、密码和私钥口令不会进入链接。网页只持久保存语言偏好。
- 需要在隧道层限制客户端时，可在可信设备执行 `tailcat genkey --client --key=client-default`。把输出的 `nodekey:…` 公钥传给管理员作为启动脚本的 `--allow` 值。连接时在「高级选项」选择对应的客户端私钥 JSON。它通常位于用户配置目录的 `tailcat/keys/client-default.private.json`。
- 通过网页连接需要信任站点分发的 JavaScript 和 Wasm。此仓库提供可从源码构建并自行托管的版本。

### 排查连接问题

| 网页提示 | 先检查 |
| --- | --- |
| 无法连接 DERP | 服务器脚本是否还在运行、链接是否最新、两端是否都能访问中继。启用 `--allow` 时，检查选取的 Tailcat 身份 JSON。 |
| 无法打开 SSH 端口 | 转发模式下，确认现有 SSH 服务在 `127.0.0.1` 提供对应端口。 |
| 主机指纹不一致 | 从服务器重新核对实际 SSH 主机公钥，再生成新链接。 |
| SSH 认证失败 | 核对用户名、登录方式和私钥或密码。确认服务器允许所选认证方式。 |
| 手机上切回网页后掉线 | 移动系统可能在后台暂停 WebSocket。回到网页检查会话状态并重新连接。 |

网页当前提供交互式 SSH。Tailcat 也能转发指定 TCP 端口。需要文件传输时，可通过配置了 SFTP 子系统的 SSH 服务、原生 Tailcat 和 SFTP 客户端处理。传统 FTP 的数据连接需要另外设置被动端口。

## 从源码构建

先克隆仓库。以下命令使用 Go 1.27.4 和 Python 3。

```sh
git clone https://github.com/tianrking/Tailcat.git
cd Tailcat
(
  cd engine
  GOOS=js GOARCH=wasm go build -trimpath -ldflags '-s -w' -o ../public/tailcat.wasm .
  cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" ../public/vendor/
  cp "$(go env GOROOT)/LICENSE" ../public/vendor/LICENSE-go
)
python3 -m http.server 4173 --bind 127.0.0.1 --directory public
```

然后访问 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。在 PowerShell 里先进入 `engine`，用 `$env:GOOS = 'js'` 和 `$env:GOARCH = 'wasm'` 设置构建目标，再执行相同的 Go 构建命令。使用 `Copy-Item` 从 `go env GOROOT` 返回的目录复制对应的运行时和许可文件，回仓库根目录启动静态服务器。

## 部署

- **Vercel**：导入仓库，构建设置由 [vercel.json](vercel.json) 提供。构建环境运行 [build-vercel.sh](build-vercel.sh)，该脚本会校验 Linux amd64 Go 工具链的 SHA-256，再生成 `public/` 下的 Wasm 和运行时。
- **其他静态托管**：本地构建后发布整个 `public/`。生产站点使用 HTTPS，并将 `tailcat.wasm` 以 `application/wasm` 提供。可参照 `vercel.json` 配置内容安全策略和其他响应头。给启动脚本的 `--site` 参数传入站点地址，生成的连接链接就会指向你的部署。

## 验证范围与上游许可

已用真实 DERP 验证 Tailcat 内置 SSH 的公钥登录，以及 Tailcat 转发到独立 SSH 服务后的密码登录。测试覆盖主机指纹不匹配、错误密码、终端输入输出和 SSH 保活。手机布局和终端按键使用 Chromium 的移动端模拟验证。

Tailcat、xterm.js 等第三方组件的许可和声明见 [public/vendor/](public/vendor/)。
