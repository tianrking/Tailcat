"use strict";

const languages = ["zh-CN", "zh-TW", "en"];
const messages = {
  title: ["Tailcat Console · 浏览器 SSH", "Tailcat Console · 瀏覽器 SSH", "Tailcat Console · Browser SSH"],
  language: ["语言", "語言", "Language"],
  guide: ["使用指南", "使用指南", "Setup guide"],
  heading: ["远程终端", "遠端終端機", "Remote terminal"],
  subtitle: ["在浏览器里通过 Tailcat 连接你的服务器。", "在瀏覽器中透過 Tailcat 連線至你的伺服器。", "Connect to your server with Tailcat from your browser."],
  profile: ["连接设置", "連線設定", "Connection"],
  profileAbout: ["从服务器链接载入，或手动填写。", "從伺服器連結載入，或手動輸入。", "Open a server link or enter the connection details."],
  address: ["Tailcat 地址", "Tailcat 位址", "Tailcat address"],
  username: ["用户名", "使用者名稱", "Username"],
  userPlaceholder: ["例如 ops", "例如 ops", "e.g. ops"],
  port: ["端口", "連接埠", "Port"],
  fingerprint: ["主机指纹", "主機指紋", "Host fingerprint"],
  fingerprintHelp: ["查看如何获取主机指纹", "查看如何取得主機指紋", "How to get the host fingerprint"],
  auth: ["登录方式", "登入方式", "Sign-in method"],
  authKey: ["SSH 私钥", "SSH 私密金鑰", "SSH private key"],
  authPassword: ["SSH 密码", "SSH 密碼", "SSH password"],
  passwordHelp: ["适用于已允许密码认证的现有 SSH 服务。", "適用於已允許密碼驗證的既有 SSH 服務。", "Requires an existing SSH server that accepts passwords."],
  advanced: ["高级选项", "進階選項", "Advanced options"],
  optional: ["选填", "選填", "Optional"],
  passphrase: ["私钥口令", "金鑰密語", "Key passphrase"],
  passphraseHelp: ["仅用于解密所选私钥", "僅用於解密所選私密金鑰", "Unlocks the selected key"],
  nodeKey: ["Tailcat 客户端身份", "Tailcat 用戶端身分", "Tailcat client identity"],
  nodeKeyHelp: ["服务端启用 --allow 时使用。", "伺服器啟用 --allow 時使用。", "Use when the server requires a Tailcat client allowlist."],
  chooseKey: ["选择私钥文件", "選擇私密金鑰檔案", "Choose a private key"],
  chooseNode: ["选择身份 JSON", "選擇身分 JSON", "Choose an identity JSON file"],
  connect: ["连接服务器", "連線至伺服器", "Connect"],
  copyLink: ["复制连接链接", "複製連線連結", "Copy connection link"],
  copyCommand: ["复制", "複製", "Copy"],
  copiedCommand: ["命令已复制。", "指令已複製。", "Command copied."],
  selectCommand: ["请选中命令并手动复制。", "請選取指令並手動複製。", "Select the command and copy it manually."],
  copyManual: ["请选中下方链接并手动复制。只通过可信渠道分享。", "請選取下方連結並手動複製。只透過可信管道分享。", "Select and copy the link below. Share it through a trusted channel."],
  terminal: ["SSH 终端", "SSH 終端機", "SSH terminal"],
  remoteTerminal: ["远程 SSH 终端", "遠端 SSH 終端機", "Remote SSH terminal"],
  clear: ["清屏", "清除畫面", "Clear"],
  fullscreen: ["全屏", "全螢幕", "Full screen"],
  leaveFullscreen: ["退出全屏", "離開全螢幕", "Exit full screen"],
  disconnect: ["断开", "中斷", "Disconnect"],
  keysLabel: ["终端快捷键", "終端機快捷鍵", "Terminal keys"],
  keyUp: ["上箭头", "向上鍵", "Up arrow"],
  keyDown: ["下箭头", "向下鍵", "Down arrow"],
  keyLeft: ["左箭头", "向左鍵", "Left arrow"],
  keyRight: ["右箭头", "向右鍵", "Right arrow"],
  browser: ["浏览器", "瀏覽器", "Browser"],
  server: ["服务器", "伺服器", "Server"],
  privacy: ["网页不保存私钥或密码", "網頁不儲存私密金鑰或密碼", "This site does not store keys or passwords"],
  source: ["Tailcat 开源项目", "Tailcat 開放原始碼", "Tailcat source"],
  guideTitle: ["如何连接服务器", "如何連線至伺服器", "Connect to your server"],
  close: ["关闭", "關閉", "Close"],
  closeGuide: ["关闭指南", "關閉指南", "Close guide"],
  guideLead: ["你需要服务器打印的连接链接，以及该服务器接受的 SSH 私钥或密码。第一次从这里开始。", "你需要伺服器印出的連線連結，以及該伺服器接受的 SSH 私密金鑰或密碼。初次使用請從這裡開始。", "You need the link printed by your server and an SSH private key or password it accepts."],
  guideComputer: ["1. 在本地电脑准备登录凭据", "1. 在本機電腦準備登入憑證", "1. Prepare your credentials on a computer"],
  guideKeyCreate: ["用密钥登录时，在电脑的终端或 PowerShell 运行下面的命令。已有合适的 SSH 密钥可直接使用。若提示保存路径已存在，请选择新文件名，避免覆盖。", "使用金鑰登入時，在電腦的終端機或 PowerShell 執行下方指令。已有適合的 SSH 金鑰可直接使用。若儲存路徑已存在，請選擇新的檔名以免覆寫。", "For key sign-in, run this in a terminal or PowerShell. You can reuse an existing SSH key. If the proposed path already exists, choose a new filename to avoid overwriting it."],
  guideKeyFiles: ["把以 .pub 结尾的公钥交给服务器管理员。没有 .pub 后缀的私钥留在要连接的设备上。密钥口令用于解锁私钥。若仅使用现有 SSH 服务的账号密码，可以跳过生成密钥。", "把以 .pub 結尾的公開金鑰交給伺服器管理員。私密金鑰留在要連線的裝置上。金鑰密語用於解鎖私密金鑰。若使用既有 SSH 服務的帳號密碼，可以略過產生金鑰。", "Give the .pub file to the server administrator. Keep the private key on the device you’ll connect from. Its passphrase unlocks the key. You can skip key generation if you’ll use an existing SSH account password."],
  guideServer: ["2. 在服务器启动服务并取得链接", "2. 在伺服器啟動服務並取得連結", "2. Start Tailcat and get the link on the server"],
  guideServerInstall: ["安装 Tailcat v0.8.0 和 Python 3，并下载启动脚本。使用 Tailcat 内置 SSH 还需要 OpenSSL。", "安裝 Tailcat v0.8.0 與 Python 3，並下載啟動指令碼。使用 Tailcat 內建 SSH 還需要 OpenSSL。", "Install Tailcat v0.8.0 and Python 3, then download the launcher. Tailcat’s built-in SSH mode also needs OpenSSL."],
  getTailcat: ["下载 Tailcat ↗", "下載 Tailcat ↗", "Get Tailcat ↗"],
  getLauncher: ["下载启动脚本", "下載啟動指令碼", "Download launcher"],
  guideBuiltIn: ["使用内置 SSH 时，把客户端公钥追加到目标系统账号的 ~/.ssh/authorized_keys。用该账号在脚本所在目录运行：", "使用內建 SSH 時，把用戶端公開金鑰加入目標系統帳號的 ~/.ssh/authorized_keys。以該帳號在指令碼所在目錄執行：", "For built-in SSH, add the client public key to ~/.ssh/authorized_keys for the account you want to use. As that account, run this in the launcher directory:"],
  guideUsePassword: ["用现有 SSH 服务的账号密码", "使用既有 SSH 服務的帳號密碼", "Use a password with an existing SSH server"],
  guidePasswordServer: ["目标 SSH 服务须已在本机监听并允许普通密码认证。以下命令转发本机端口 22。把 your_user 换成实际 SSH 用户名，确认公钥文件是该 SSH 服务使用的 Ed25519 主机公钥。", "目標 SSH 服務須已在本機監聽並允許一般密碼驗證。下方指令轉送本機連接埠 22。請將 your_user 換成實際 SSH 使用者名稱，並確認檔案是該服務的 Ed25519 主機公開金鑰。", "Your existing SSH server must listen on loopback and accept standard SSH password authentication. This example forwards port 22. Replace your_user and verify that the file is the listener’s Ed25519 host public key."],
  guidePasswordNotes: ["使用其他端口时改 --ssh-port 的值。登录由现有 SSH 服务验证。需要 MFA 的键盘交互式登录暂未接入。Tailcat 内置 SSH 使用公钥认证。", "使用其他連接埠時請調整 --ssh-port。登入由既有 SSH 服務驗證。需要 MFA 的鍵盤互動式登入尚未支援。Tailcat 內建 SSH 使用公開金鑰驗證。", "Set --ssh-port to match your listener. The existing SSH server checks the password. Keyboard-interactive MFA is outside this client’s supported methods. Built-in Tailcat SSH uses public-key authentication."],
  guideServerResult: ["服务器会打印 HTTPS 连接链接。保留进程运行，把整条链接传给要连接的电脑或手机。临时 Tailcat 地址在服务重启后需换成新链接。", "伺服器會印出 HTTPS 連線連結。請讓程序持續執行，將完整連結傳到要連線的電腦或手機。若使用臨時 Tailcat 位址，重啟後請使用新連結。", "Keep the server process running and send its complete HTTPS link to the computer or phone you’ll use. With an ephemeral Tailcat address, use the new link after a server restart."],
  guideClient: ["3. 在电脑或手机上打开链接", "3. 在電腦或手機開啟連結", "3. Open the link on your computer or phone"],
  guideClientUse: ["链接会预填地址、用户名、端口、主机指纹和登录方式。核对后，选择 SSH 私钥文件或输入 SSH 密码，再点连接。加密私钥的口令在高级选项中输入。", "連結會預填位址、使用者名稱、連接埠、主機指紋及登入方式。核對後選擇 SSH 私密金鑰檔案或輸入 SSH 密碼，再按連線。加密金鑰的密語請在進階選項輸入。", "The link prefills the address, user, port, fingerprint and sign-in method. Verify the details, then choose the SSH private key or enter the SSH password. Use Advanced options to unlock an encrypted key."],
  guidePhone: ["用 Safari 或 Chrome 打开链接。密钥登录时，在系统文件选择器选你保存在此设备上的私钥。连接后点终端唤出键盘，也可用终端下面的 Tab、方向键和 Ctrl+C。", "請用 Safari 或 Chrome 開啟連結。使用金鑰時，從系統檔案選擇器選取此裝置上的私密金鑰。連線後點一下終端機開啟鍵盤，也可使用下方的 Tab、方向鍵與 Ctrl+C。", "Open the link in Safari or Chrome. For key sign-in, use the system file picker to choose the private key saved on that device. Tap the terminal to open the keyboard. Tab, arrows and Ctrl+C are also available below the session."],
  guideLinkPrivacy: ["连接链接含 Tailcat 地址，应通过可信渠道分享。链接不包含私钥、密码或密钥口令。启用 --allow 的服务器还需要选取对应的 Tailcat 客户端身份 JSON。", "連結包含 Tailcat 位址，請透過可信管道分享。連結不含私密金鑰、密碼或金鑰密語。若伺服器啟用了 --allow，請選取對應的 Tailcat 用戶端身分 JSON。", "Share the link through a trusted channel because it contains the Tailcat address. Keys, passwords and passphrases stay out of the link. A server using --allow also requires the matching Tailcat client identity JSON."],
  troubleshooting: ["连接不上时怎么查", "無法連線時如何排查", "Troubleshoot a connection"],
  troubleshootRelay: ["卡在 DERP 阶段：确认服务器进程还在运行，两端网络允许访问中继，并使用服务端最新链接。若开启 --allow，确认客户端身份已获准。", "若停在 DERP 階段，請確認伺服器程序仍在執行、兩端可存取中繼，並使用最新連結。若已啟用 --allow，請確認用戶端身分獲准。", "If DERP stalls, check that the server process is running, both networks can reach the relay, and the link is current. If --allow is set, check the client identity."],
  troubleshootFingerprint: ["主机指纹不匹配：通过服务器管理员核对 SSH 服务地址和主机公钥，然后重新生成链接。", "主機指紋不相符時，請向伺服器管理員核對 SSH 服務位址及主機公開金鑰，再重新產生連結。", "If the host fingerprint changes, confirm the SSH service and its host key with the server administrator before generating a fresh link."],
  troubleshootAuth: ["认证失败：检查用户名和登录方式。密钥模式选没有 .pub 后缀的私钥。密码模式确认目标 SSH 服务允许普通密码认证。", "驗證失敗時，請核對使用者名稱及登入方式。金鑰模式請選取私密金鑰。密碼模式請確認目標 SSH 服務允許一般密碼驗證。", "If authentication fails, check the account and sign-in method. For a key, select the private key. For a password, verify that standard password authentication is enabled."],
  troubleshootPhone: ["手机切到后台或换网后可能掉线。回到页面，确认连接状态再重新连接。", "手機切到背景或換網路後可能會斷線。回到網頁確認狀態，再重新連線。", "Phones may suspend the session in the background or when switching networks. Check the session status when you return."],
  guideOtherProtocols: ["文件传输和其他 TCP 服务", "檔案傳輸及其他 TCP 服務", "File transfers and other TCP services"],
  guideProtocols: ["Tailcat 可以转发指定 TCP 端口。有 SFTP 子系统的 SSH 服务器可通过原生 Tailcat CLI 或 TCP 转发配合 SFTP 客户端。FTP 有独立控制和数据连接，要额外处理被动端口。这个网页提供交互式 SSH 终端，网页文件管理需要单独实现。", "Tailcat 可以轉送指定的 TCP 連接埠。具備 SFTP 子系統的 SSH 伺服器可搭配原生 Tailcat CLI 或 TCP 轉送及 SFTP 用戶端使用。FTP 有獨立的控制及資料連線，須另外設定被動連接埠。此網頁提供互動式 SSH 終端機，網頁檔案管理需另外實作。", "Tailcat can forward specific TCP ports. An SSH server with SFTP can be used through the native Tailcat CLI or a TCP forward plus an SFTP client. FTP uses separate control and data connections, so passive ports need additional setup. This web app provides an interactive SSH terminal. Web file management would need a separate client feature."],
  show: ["显示", "顯示", "Show"],
  hide: ["隐藏", "隱藏", "Hide"],
  showAddress: ["显示地址", "顯示位址", "Show address"],
  hideAddress: ["隐藏地址", "隱藏位址", "Hide address"],
  needAddress: ["请输入完整的 tc… 地址。", "請輸入完整的 tc… 位址。", "Enter the complete tc… address."],
  needUser: ["请输入 SSH 用户名。", "請輸入 SSH 使用者名稱。", "Enter the SSH username."],
  needPort: ["请输入 1 到 65535 的整数端口。", "請輸入 1 到 65535 的整數連接埠。", "Enter a port between 1 and 65535."],
  needFingerprint: ["请输入完整的 SHA256 主机指纹。", "請輸入完整的 SHA256 主機指紋。", "Enter the complete SHA256 host fingerprint."],
  needKey: ["请选择已授权的 SSH 私钥文件。", "請選擇已授權的 SSH 私密金鑰檔案。", "Choose an authorized SSH private key."],
  passwordNeeded: ["请输入该服务器账号的 SSH 密码。", "請輸入伺服器帳號的 SSH 密碼。", "Enter the SSH account password."],
  keySize: ["请选择不超过 128 KB 的密钥文件。", "請選擇不超過 128 KB 的金鑰檔案。", "Choose a key file under 128 KB."],
  inviteLoaded: ["已载入链接。请核对连接资料并提供 SSH 凭据。", "已載入連結。請核對連線資料並提供 SSH 憑證。", "Link loaded. Verify the server details and provide your SSH credential."],
  badInvite: ["连接链接不完整。请索取新链接或手动填写。", "連線連結不完整，請索取新連結或手動輸入。", "The link is incomplete. Get a new link or enter the details manually."],
  activeInvite: ["请先断开当前会话，再重新打开新链接。", "請先中斷目前的工作階段，再重新開啟新連結。", "Disconnect the current session and reopen the new link."],
  copiedLink: ["链接已复制。请通过可信渠道分享。", "連結已複製。請透過可信管道分享。", "Link copied. Share it through a trusted channel."],
  idleState: ["未连接", "未連線", "Disconnected"],
  idleTitle: ["等待连接", "等待連線", "Ready to connect"],
  idleHelp: ["连接成功后，即可在这里操作远程 Shell。", "連線成功後即可在這裡操作遠端 Shell。", "Your remote shell will open here."],
  connecting: ["正在连接", "正在連線", "Connecting"],
  connected: ["已连接 · SSH", "已連線 · SSH", "Connected · SSH"],
  failed: ["连接失败", "連線失敗", "Connection failed"],
  loading: ["正在加载 SSH 引擎", "正在載入 SSH 引擎", "Loading SSH engine"],
  derpStage: ["正在连接 DERP 中继", "正在連線至 DERP 中繼", "Connecting to DERP"],
  sshStage: ["正在验证主机并登录 SSH", "正在驗證主機並登入 SSH", "Verifying host and signing in"],
  offline: ["当前设备离线。恢复网络后再连接。", "目前裝置離線。請在網路恢復後再連線。", "This device is offline. Reconnect after the network returns."],
  timeout: ["连接超时。请检查网络并重试。", "連線逾時。請檢查網路後重試。", "Connection timed out. Check your network and retry."],
  invalidAddress: ["Tailcat 地址无效。请使用服务端输出的完整地址。", "Tailcat 位址無效。請使用伺服器輸出的完整位址。", "Invalid Tailcat address. Use the full address printed by the server."],
  derpFailed: ["无法通过 DERP 联系服务器。请检查服务、地址、网络和 --allow 设置。", "無法透過 DERP 聯絡伺服器。請檢查服務、位址、網路及 --allow 設定。", "Could not reach the server through DERP. Check the service, address, network and --allow settings."],
  portFailed: ["中继已连通，但 SSH 端口无法打开。请检查目标端口和 SSH 服务。", "中繼已連通，但無法開啟 SSH 連接埠。請檢查連接埠與 SSH 服務。", "DERP connected, but the SSH port did not open. Check the target port and SSH service."],
  hostMismatch: ["主机指纹不匹配。服务器返回 {detail}。请向管理员核对后再试。", "主機指紋不相符。伺服器回傳 {detail}。請向管理員核對後重試。", "Host fingerprint mismatch. The server presented {detail}. Verify it with the server administrator."],
  authFailed: ["SSH 认证未通过。请确认账号、登录方式和凭据。", "SSH 驗證未通過。請確認帳號、登入方式與憑證。", "SSH authentication failed. Check the account, sign-in method and credential."],
  handshakeFailed: ["SSH 握手未完成。请确认该端口提供 SSH 并检查网络。", "SSH 握手未完成。請確認連接埠提供 SSH 並檢查網路。", "The SSH handshake did not complete. Check that the port serves SSH and the network is stable."],
  sessionFailed: ["无法打开 SSH 会话。请检查服务器策略。", "無法開啟 SSH 工作階段。請檢查伺服器原則。", "Could not open the SSH session. Check the server policy."],
  ptyFailed: ["SSH 服务拒绝分配交互终端。请检查服务器的 PTY 设置。", "SSH 服務拒絕配置互動式終端機。請檢查伺服器的 PTY 設定。", "The SSH server refused an interactive terminal. Check its PTY policy."],
  shellFailed: ["SSH 服务拒绝打开 Shell。请检查该用户权限。", "SSH 服務拒絕開啟 Shell。請檢查使用者權限。", "The SSH server refused a shell. Check the account permissions."],
  passphraseNeeded: ["该私钥已加密。请填写密钥口令。", "此私密金鑰已加密。請輸入金鑰密語。", "This private key is encrypted. Enter its passphrase."],
  invalidKey: ["无法读取 SSH 私钥。请检查文件格式和密钥口令。", "無法讀取 SSH 私密金鑰。請檢查檔案格式與金鑰密語。", "Could not read the SSH private key. Check the file format and passphrase."],
  invalidNodeKey: ["客户端身份无效。请选择 tailcat genkey --client 生成的 JSON 私钥。", "用戶端身分無效。請選擇 tailcat genkey --client 產生的 JSON 私密金鑰。", "Invalid client identity. Choose the private JSON file created by tailcat genkey --client."],
  engineLoadFailed: ["无法加载 SSH 引擎。请刷新页面后重试。", "無法載入 SSH 引擎。請重新整理網頁後重試。", "Could not load the SSH engine. Refresh the page and retry."],
  engineExited: ["SSH 引擎意外退出。请重新连接。", "SSH 引擎意外結束。請重新連線。", "The SSH engine exited unexpectedly. Reconnect to try again."],
  readFailed: ["无法读取凭据文件或启动 SSH 引擎。", "無法讀取憑證檔案或啟動 SSH 引擎。", "Could not read the credential file or start the SSH engine."],
  inputOverflow: ["终端输入超过缓冲限制，会话已断开。", "終端機輸入超過緩衝限制，連線已中斷。", "Too much terminal input was queued, so the session was closed."],
  connectionLost: ["SSH 连接已中断。请确认网络后重新连接。", "SSH 連線已中斷。請確認網路後重新連線。", "The SSH connection was lost. Check your network and reconnect."],
  heartbeatTimeout: ["服务器未响应 SSH 检测，连接已断开。", "伺服器未回應 SSH 偵測，連線已中斷。", "The server stopped responding to SSH keepalives. The session was closed."],
  disconnected: ["已断开连接。", "已中斷連線。", "Disconnected."],
  canceled: ["已取消连接。", "已取消連線。", "Connection canceled."],
  ended: ["远程会话已结束。", "遠端工作階段已結束。", "The remote session ended."],
  exited: ["远程会话已结束，退出状态 {detail}。", "遠端工作階段已結束，結束狀態為 {detail}。", "The remote session ended with exit status {detail}."],
};

function preferredLanguage() {
  const saved = (() => {
    try { return localStorage.getItem("tailcat-language"); } catch { return null; }
  })();
  if (languages.includes(saved)) return saved;
  for (const locale of navigator.languages ?? [navigator.language]) {
    if (/^zh-(?:Hant|TW|HK|MO)\b/i.test(locale)) return "zh-TW";
    if (/^zh\b/i.test(locale)) return "zh-CN";
    if (/^en\b/i.test(locale)) return "en";
  }
  return "en";
}

let language = preferredLanguage();

function t(key, detail = "") {
  return (messages[key]?.[languages.indexOf(language)] ?? messages.sessionFailed[2])
    .replace("{detail}", () => String(detail));
}

function translatePage() {
  document.documentElement.lang = language;
  document.title = t("title");
  for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = t(node.dataset.i18n);
  for (const node of document.querySelectorAll("[data-i18n-label]")) node.setAttribute("aria-label", t(node.dataset.i18nLabel));
  for (const node of document.querySelectorAll("[data-i18n-placeholder]")) node.placeholder = t(node.dataset.i18nPlaceholder);
}
