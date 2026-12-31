# Doemet iOS

使用 Xcode 26.6 打开 [Doemet.xcodeproj](Doemet.xcodeproj)，选择 **Doemet** 和目标 iPhone 模拟器，按 ⌘R。最低系统 iOS 16.6，业务 App ID 为 `83293368`，App Store 编号为 `6852989426`，Bundle ID 为 `com.doemet.app`。

[AppIcon](Doemet/Assets.xcassets/AppIcon.appiconset/AppIcon.png) 使用 [Figma 的 Doemet 图标](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=180-2492)，保留 1024 × 1024 的不透明方形原图，由系统处理桌面圆角。[LaunchScreen.storyboard](Doemet/LaunchScreen.storyboard) 同时用于系统启动屏和原生加载层，从工程内的 Assets.xcassets 读取 [LaunchBackground](Doemet/Assets.xcassets/LaunchBackground.imageset) 和 [launch-logo](Doemet/Assets.xcassets/launch-logo.imageset)。更换标志时，请同步更新 [H5 原图](../H5/public/assets/launch-logo.png) 并重新构建 H5，保持启动画面一致。

## 构建与更新

Xcode 在 Copy Bundle Resources 中整体复制 [SnowCrystalSymmetry](Doemet/SnowCrystalSymmetry) 目录。目录内的 SnowCrystalSymmetry.png 是带启动标志预览的本地 H5 资源包。请保留文件夹引用，避免图像优化工具重写 PNG 附加块。已同步后可以仅用 iOS 工程运行或归档，Xcode 不需要 Node.js 和 H5 源码。

工程只保留 Release 配置。运行时关闭 Web 检查和控制台输出，归档单独生成 dSYM 供崩溃分析。Fastlane 发布时由 match 提供团队和签名描述文件。签名文件须对应 `com.doemet.app`，并包含 `com.apple.developer.applesignin` 的 `Default` 权限。使用其他 Bundle ID 安装的旧包会保留在手机上，正式包单独存储钥匙串登录状态和本地草稿。

在 CircleCI 的 `main` 分支手动运行流水线时，传入布尔参数 `sign_only=true`，即可使用项目已有的 SSH 权限和 `FASTLANE_USER` 对应的 match 分支为 `com.doemet.app` 导出 App Store 签名包。到任务的 Artifacts 中查找 IPA。这个入口跳过 App Store Connect 和蒲公英的包上传，沿用发布流程的 match 写入权限，缺少证书或描述文件时可能创建并同步签名资料。未传该参数时仍执行原来的 `release` 上传流程。

更新 Vue 时使用 Node.js 24 和 npm，保持 H5 与 iOS 两个目录同级。首次安装前端依赖在 H5 目录执行 `npm ci`。

| 操作 | 结果 |
| --- | --- |
| 在 H5 执行 `npm run dev` | 浏览器保留热更新。修改 src、public 或 index.html 后合并连续保存，自动触发生产打包和同步 |
| 在 H5 执行 `npm run build` | 输出 dist，核对资源与 SHA-256 清单，压缩加密并逐项验证，再原子替换 PNG |
| 在 H5 执行 `npm run build:watch` | 监听源码依赖与 public 素材，持续更新资源包 |
| Xcode Run 或 Archive | 将当前资源包复制到 Doemet.app/SnowCrystalSymmetry，不触发前端打包 |
| CircleCI 主分支打包 | 在 Fastlane 签名或发布前构建 H5 并核对资源 |

每次更新项目都要在 H5 目录执行 `npm run build` 和 `npm run check:ios`，将生成的 PNG 随工程一起提交。构建后执行 `npm run check:ios -- "/实际路径/Doemet.app"`，核对安装包的资源、版本和旧目录残留。重新安装才能使用新的本地资源。不要手工修改 dist 或生成的 PNG。

### 资源加载与启动

打包脚本 [ios-package.mjs](../H5/scripts/ios-package.mjs) 用 PNG 的 tEXt 块说明包格式，doHM 保存认证加密的目录，doHF 按目录顺序存放各文件。每个文件使用 zlib 压缩和 AES-256-GCM 加密，路径参与认证。文件未变时复用已核验的密文。离线解密需要随 App 分发资源密钥，包内只允许放可分发的客户端资源，禁止放入服务密钥或用户数据。

[资源读取](Doemet/starlitParchmentFleckCount.swift)在后台映射安装包文件，先读取目录，再按请求认证、解压和校验 SHA-256。明文交给 [WKWebView 本地协议](Doemet/folioArchiveCatalog.swift)，不写入缓存目录。系统启动屏和原生覆盖层共用同一 storyboard，Vue 入口确认样式、插画、字体和首帧就绪后通过 boot.ready 撤层。超时或失败时保留品牌画面与重试入口。

[Swift 命名对照](../docs/Doemet-Swift命名对照.md)仅供维护。系统协议签名保持不变，序列化字段使用 CodingKeys 保留原值。

Swift 业务字符串通过 [ditherNoiseAmplitude](Doemet/ditherNoiseAmplitude.swift) 在使用时还原。维护时按 Swift 的 Character 遍历原值，每个完整字符后追加一个随机英文字母或数字，最后再转义为 Swift 字面量。字符串插值只处理固定片段，动态值原样拼接。系统日志插值模板和格式说明符保留原样。这种可逆处理不能保护密钥。修改会话字段或清单字段后，必须运行下方两组 Swift 测试。

## 数据和凭据

- WebView 从 `doemet://app/index.html` 启动。页面、脚本、字体样式和图片来自安装包。服务请求由 Swift 发送到 `https://clientbackend.doemetbright.online/api/v2/`，禁止重定向和跨域地址，生产环境无需运行本机 Vite 服务。
- 首次安装直接运行即可。模拟器和真机均通过相同的 Swift 代码接入。无需从 Mac 写入应用密钥，无需使用 SSH 或在 Xcode 里填入服务凭据。
- 启动时与首帧并行准备客户端接入。原生层在本机钥匙串保存独立的 P-256 私钥，签署服务器的一次性挑战。签名只用于证明持有此密钥，不证明安装包由 Apple 分发。私钥和客户端凭据不经过网页。旧版的共享密钥不再读取。
- 客户端凭据有效期 30 分钟，仅保存在内存中。距离到期不足 30 秒时，在下一次请求前自动更新。服务重启后若收到明确的客户端失效错误，只重新签发并重试原请求一次。离线时可以重试，网络超时不会自动重发业务操作。
- 账号会话使用独立的钥匙串条目。沿用原有登录及 30 天刷新期限，客户端凭据更新不触发注销。服务端仍会验证应用、用户、功能和业务权限。
- H5 开发和打包预览默认与 iOS 使用同一正式库，客户端凭据及登录会话独立。只有显式执行 `npm run dev:local` 时浏览器使用开发库，iOS 始终使用正式服务。

## 统一桥接

Vue 通过 `src/services/native.js` 调用 `window.webkit.messageHandlers.doemet.postMessage`。仅本地包顶层页面可调用，消息包含 id、action 和 payload。WebKit Promise 回传，取消使用同 id 的 cancel。扩展能力须同时更新 [原生桥接](Doemet/compassRoseOrientation.swift) 与现有调用方。

| 能力 | 行为 |
| --- | --- |
| boot.ready | Vue 挂载、图片解码、字体和绘制完成后撤下原生启动层，加载失败可重试 |
| api.request、session.current | 复用 api.js 的 JSON、附件和二进制接口。令牌仅在原生保存，401 合并刷新。会话恢复只给 Vue 用户编号，退出和注销清除凭据 |
| photo.choose | 表单点击后打开 PHPicker，后台缩图和重新编码，复用现有上传接口 |
| voice.start、voice.stop、voice.cancel | 广场录音使用 AAC，最长 60 秒，离开页面或退后台取消录音 |
| capture.authorize | 用户选择视频预览才请求相机和麦克风，WebKit 复用已有直播媒体流。群聊房只走封面和历史会话接口 |
| system.settings | 打开本 App 的系统设置 |
| clipboard.copy、system.translate | 保留原生桥接能力。当前页面没有复制正文或系统翻译按钮，系统翻译要求 iOS 17.4 及以上 |
| apple.signIn | 经系统请求 Apple 授权，原生层直接向正式服务提交身份令牌。首次注册需另行确认年龄和注册意愿。Apple 账号注销时重新授权 |
| store.purchase | 点选服务端配置的商品 ID 后，用 StoreKit 1 的 SKMutablePayment 直接交给 SKPaymentQueue，每次一份。最终价格与币种以 Apple 支付确认为准 |
| store.resume | 登录、回到前台和交易更新时检查本机未完成交易。原生层将收据交给服务端核验，收到对应账号和交易的到账流水后才完成交易。缺少收据时，仅在用户点选充值档位时发起收据刷新。沙盒与正式购买使用相同的到账提示 |

Apple 登录由系统授权，Swift 将身份令牌和一次性随机数提交给服务器。上线时按[部署手册](../Service/deploy/README.md)确认进程实际读取的 `DOEMET_APPLE_CLIENT_ID` 为 `com.doemet.app`。App Store Connect API 私钥仅供发布工具使用，不能放入安装包或用作 Apple 登录密钥。

## 验收

- H5 目录运行 `npm test`。正式代理运行后，在 H5 目录执行 `npm run smoke` 或 `npm run smoke:preview`，写入范围见 [H5 说明](../H5/README.md)。
- 在从未安装过本应用的模拟器运行 Release，点击首次启动按钮，确认可以进入欢迎页、阅读协议、进入登录或注册。断网时重试，在网络恢复后应能继续。验证结束后再用保留旧登录态的设备做覆盖安装测试。
- 在项目根目录执行 `swiftc iOS/Doemet/{waxSealRelief,geodesicRouteInterpolation,routeAzimuthVariance,ditherNoiseAmplitude}.swift iOS/Tests/*.swift -o /tmp/doemet-access-tests && /tmp/doemet-access-tests`，在独立进程验证并发接入、凭据过期、断网恢复和会话隔离，不操作系统钥匙串或真实用户。
- 在项目根目录执行下列命令，以 App 本身使用的 Swift 代码逐文件比较资源，测试路径和 MIME 类型。可将最后一行的 iOS/Doemet 替换成 Doemet.app 的实际路径。

```sh
swiftc -O iOS/Doemet/{starlitParchmentFleckCount,folioArchiveCatalog,routeAzimuthVariance,ditherNoiseAmplitude}.swift iOS/Tests/WebPackage/WebPackageTests.swift -o /tmp/doemet-package-tests
/tmp/doemet-package-tests iOS/Doemet H5/dist
```

- 实际权限弹窗、相册、录音、摄像、系统翻译、Apple 账号与内购必须另行真机验收。内购需在 App Store Connect 中配置正式应用的七档消耗型商品，核对系统确认金额、取消、延迟批准和中断后补单。推送和跨网络视频中继尚未开通。
