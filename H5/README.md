# Doemet H5

Vue 3、Vue Router、Vite 和普通 CSS。工程与同级 Service 分开维护。iOS 工程在同级 iOS 目录，加载构建后的本地资源。

## 本机运行

默认连接 Doemet 正式服务器。发帖、发信、编辑资料等操作会直接写入正式库。无需启动本机 Service。首次使用 Node.js 24 安装锁定依赖，在 H5 目录运行以下命令。

```sh
npm ci
npm run dev
```

- [启动页](http://127.0.0.1:5173/) · [欢迎页](http://127.0.0.1:5173/#/welcome) · [社区规则](http://127.0.0.1:5173/#/guidelines) · [登录入口](http://127.0.0.1:5173/#/login)
- 主流程从首次启动的箭头开始，确认社区规则及用户协议及隐私政策后可进入邮箱登录。输入邮箱后选择登录或另行注册，失败不会自动建号。指定账号见项目根目录的 AGENTS.md。
- `npm run dev` 和 `npm run preview` 只监听本机，分别在 5173 和 4173 端口将同源 `/api/v2/` 转到 `https://clientbackend.doemetbright.online/api/v2/`。请通过其中一个入口打开 H5。单独的静态目录没有代理，不能独立访问接口。iOS 通过统一桥接使用正式服务与 Keychain，详见 [iOS 工程说明](../iOS/README.md)。
- 仅 Node 代理读取 `../Service/.local/h5-client.key`，文件权限为 0600。缺少凭据时接口返回 503，请按[部署说明](../Service/deploy/README.md)配置并重启代理。禁止把凭据放入前端环境变量、浏览器、源码或 dist。
- 本机系统解析正式域名返回 ENOTFOUND 或 EAI_AGAIN 时，代理单独查询该域名的 DNS A 记录。HTTPS 和联调的 WSS 仍验证正式域名证书。两次均失败时显示重试，避免重新提交写操作。实时联调使用 Service 已有的 ws 依赖，首次联调前在 Service 目录执行 `npm ci`。
- 仅当需要开发库时，先在 Service 目录执行 `npm start`，再在 H5 执行 `npm run dev:local`。该模式只访问本机 3200 端口，读取 Service/.local/dev.env。切换后刷新页面并重新登录。代理拒绝环境不一致的旧页面请求，网络失败不会跨库重试。
- 浏览器将正式环境的会话、信件草稿、隐藏记录和房间输入按环境隔离。本机旧草稿保留在原来源，使用相同域名和端口回到本机模式可继续编辑。原生缓存与设备协议状态保持原有规则。
- Doemet 同一账号只保留最近一次成功登录的会话。浏览器、iOS 和联调脚本遵循相同规则，使用正式账号跑登录测试也会使其原会话失效。前台每 15 秒检查一次会话，返回前台或恢复联网时也会检查。断网不清除登录状态。
- 会话仅保存在当前标签页，协议选择保存在设备上。登录后通过 Service 获取资料、媒体、动态、关系、信箱、草稿、Live 和钱包。草稿修改在服务器确认前按账号暂存，确认后移除暂存。旧版草稿和隐藏信件在对应账号登录后同步，失败时保留待同步记录。投递结果不明时按请求号核对。退出在服务器撤销会话。
- 桌面浏览器居中预览，手机按实际宽度排版。一级页面显示底栏，二级页面不保留底栏空位。正文使用 Apple 系统字体与系统回退，品牌字标、插画、图标和图片为本地 Figma 资源。

## 当前范围

交互以交接包 HTML 为准，视觉参照 Figma 与原始本地素材。登录使用邮箱和密码。协议允许直接确认，注册需确认 18 岁以上。三步资料可跳过，简介加至少一个兴趣后开放推荐。资料页可预览公开字段。日期按服务端时区展示。

未手动选择语言时，启动、回到前台或系统语言变化时按设备的首选语言列表匹配英语或阿拉伯语，未匹配时使用英语。设置页可直接选择 English 或 العربية，立即更新界面语言和排版方向。选择保存在本机的 `doemet.appLanguage` 中，之后从启动首帧起优先使用。独立预览可用 `&lang=ar` 或 `&lang=en` 指定测试语言。

Welcome 03 使用交接包的两套 Apple 按钮原图。Apple 和邮箱入口共用协议勾选状态。iOS 通过原生桥接发起系统 Apple 授权，首次使用时须确认年龄并主动注册。浏览器预览没有原生授权能力，可以取消或转到邮箱登录注册。不会模拟 Apple 身份或创建账号。

发现、连接申请、笔友、五种载体、四种信纸、照片翻转、收藏撤回、钱包账本、广场、直播和安全入口均通过同级 Service 联调。原有互关或实际回复权限与七档商品保留。设置中的注销会停用账号并生成工单，最终删除需运营处理。注销成功后清理会话并返回登录页，页面不显示工单号。公开瓶须从本机后台审核。生产内容审核及跨网络媒体中继尚未接入。协议及隐私文案供本机预览。

钱包按 `wallet/products` 的商品 ID、金额、币种和钻石数展示，不预查 Apple 商品。点选一档时通过 `store.purchase` 交由系统确认。浏览器仅提示前往 iPhone。购买反馈、举报、拉黑、动态删除和推荐用尽共用 `App.vue` 的居中 Toast。

开发库执行 `cd Service && npm run handoff` 可导入九条动态、一张明信片、三间预置离线房及相关资料和媒体。重复执行保留已编辑的资料与用户发言。可见范围沿用指定账号权限、审核和拉黑规则。接口失败时显示重试入口。

## 检查

- `npm test` 检查旧草稿迁移、断网重试、账号隔离、协议记录、账号错误、刷新竞争及会话失效、边缘手势判定和弹窗取消。
- 开发服务运行期间执行 `npm run smoke`，打包预览运行期间执行 `npm run smoke:preview`。两者均先检查代理拦截、正式环境标记与应用编号，再使用指定账号检查登录、资料、21 组列表、会话、实时未读数、封面、群聊历史、报价及退出撤销。检查会产生正常登录及进出房记录，并新建、修改、删除一封随机编号的私有草稿。不会发送消息、发布动态或购买商品。
- `npm run build` 输出 dist，检查本地资源、相对路径、私有配置、内部数据标识和开发地址，随后自动同步到 iOS/Doemet/SnowCrystalSymmetry/SnowCrystalSymmetry.png。开发服务器启动、保存源码、更新 public 以及监听构建都复用该流程。交付前运行 `npm run check:ios` 逐项比对包内文件。附带 `-- "/实际路径/Doemet.app"` 可一并核对 Xcode 产物。
- `npm run preview` 在 [本机预览端口](http://127.0.0.1:4173/) 验证打包结果。
- [独立布局用例](http://127.0.0.1:5173/tests/screens.html) 使用内存路由和服务端提供的独立场景，可追加 ?page=email、?page=inbox 或 ?page=profile。独立用例不计入真实登录验证，也不进入生产包。

- [双语布局检查](http://127.0.0.1:5173/tests/matrix.html) 使用 320、375、393、430 四种宽度，检查页面横向溢出和底栏层级。在独立用例增加 `&lang=ar` 查看 RTL。
- [浏览器媒体自测](http://127.0.0.1:5173/tests/media.html) 在同一浏览器内使用两个 WebRTC 端点、画布和内存信令。与 Service 真实房间信令的接口测试分别执行，不需要设备权限，不产生直播记录。

## 按交接包顺序复测

[本机应用](http://127.0.0.1:5173/) 默认连接正式 Service，已同意协议的用户重新打开时会恢复会话或进入登录。下表各入口仅供开发时预览，使用独立的内存数据，刷新即重置。可以从首次启动反复体验，不需要清除浏览器数据。真实登录和数据持久化请在本机应用验证。

静态启动图按 [Figma 启动图](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=181-2725) 布局。[launch-logo.png](public/assets/launch-logo.png) 是 330 × 330 的三倍图，显示为 110 × 110。更换图片时，请同步更新 [iOS 启动标志](../iOS/Doemet/Assets.xcassets/launch-logo.imageset/launch-logo.png)，H5 构建只更新 SnowCrystalSymmetry 资源包。打开[静态启动图预览](http://127.0.0.1:5173/tests/launch.html)可停在这一帧，标签页标题显示英、阿双语的尺寸检查结果。

首帧就绪后，原有引导页播放一次五载体回弹，随后保留轻微漂浮和环形星光。首次进入可随时点箭头，返回时也能再次查看。回访用户在请求服务的同时播放开场，自动跳转只等漂流瓶的 840 毫秒回弹结束。系统开启「减少动态效果」时跳过动画和等待。可在[阿拉伯语引导页预览](http://127.0.0.1:5173/tests/screens.html?page=&lang=ar)检查反向箭头。

| 复测入口 | 操作与预期 | 对应文件（页面在 `src/views`，组件在 `src/components`） |
| --- | --- | --- |
| [首次启动](http://127.0.0.1:5173/tests/screens.html?page=) | 点击箭头，检查五载体收拢、两张照片依次展开和 Get started 入场。开启减少动态效果时应直接切页。查看社区规则和协议，确认后检查两个登录按钮的勾选联动，以及 Apple 提示和邮箱跳转。填写邮箱，进入密码页或切换注册，打开协议再关闭应保留输入。 | `index.html`、`SplashView.vue` 处理首屏与五载体插画。`GuidelinesView.vue`、`LoginView.vue` 同步同意状态。`EmailView.vue` 处理表单校验、密码显隐和取消。`PolicyLinks.vue`、`PolicyContent.vue`、`PolicyView.vue` 共用协议正文和阅读入口。 |
| [完善资料](http://127.0.0.1:5173/tests/screens.html?page=setup) | 从资料引导进入三步填写，检查头像菜单、简介、兴趣、公开开关和返回。 | `ProfileForm.vue` 调整引导、头像操作和分步表单。 |
| [发现](http://127.0.0.1:5173/tests/screens.html?page=discover) | 查看动态、共同兴趣和个人页，填写申请后取消再打开，核对输入保留以及待处理、已连接时的按钮。 | `DiscoverView.vue` 展示动态及关系状态。`PersonView.vue` 处理申请和个人页。`PostView.vue` 调整发动态时的兴趣选择。 |
| [收件箱](http://127.0.0.1:5173/tests/screens.html?page=inbox) · [带照片的草稿](http://127.0.0.1:5173/tests/screens.html?page=write&card=1) | 查看在途与已送达信件，点击翻面。打开信纸选择，横滑切换，尝试解锁并从余额不足提示进入钱包。返回应保留收件人、照片、正文和刚才预览的信纸。 | `InboxView.vue`、`LetterView.vue` 处理列表、送达进度和撤回入口。`Postcard.vue` 处理翻面。`WriteView.vue` 处理选纸、价格确认与草稿恢复。`PageHeader.vue` 根据路由历史返回。 |
| [直播列表](http://127.0.0.1:5173/tests/screens.html?page=live&rooms=1) · [阿拉伯语广场](http://127.0.0.1:5173/tests/screens.html?page=world&lang=ar) | 检查直播卡片和[开播设置](http://127.0.0.1:5173/tests/screens.html?page=host)。打开广场历史记录，查看单条内容和举报入口。 | `LiveView.vue` 调整房间列表。`CreateRoom.vue` 调整开播准备。`CommunityView.vue` 调整观众管理、广场消息、历史记录和输入区。 |
| [我的](http://127.0.0.1:5173/tests/screens.html?page=profile) · [钱包](http://127.0.0.1:5173/tests/screens.html?page=account/wallet&ledger=1) · [黑名单](http://127.0.0.1:5173/tests/screens.html?page=account/blocked&blocked=1) | 点击头像预览公开资料。打开钱包流水核对收支正负号，打开解除拉黑确认框后取消，检查原列表仍在。 | `ProfileView.vue` 处理资料预览入口。`AccountView.vue` 调整钱包、申请、黑名单和设置。`SafetyMenu.vue` 处理分步举报及后续拉黑。 |

`src/styles/base.css` 负责通用布局与安全区，`entry.css` 负责启动、登录和资料填写，`home.css`、`flow.css` 负责主页面、详情、信纸和弹窗。`src/services/ar.json` 补充阿拉伯语界面文案。`tests/screens.html` 隔离存储，`tests/screens.js` 请求独立场景并检查布局。

[双语布局检查](http://127.0.0.1:5173/tests/matrix.html) 完成时应显示 124 个页面或状态 × 4 种尺寸 × 2 种语言，共 992 项。检查范围包括语言匹配、欢迎页转场、登录入口与协议联动、多级进退、弹窗返回、滚动恢复、首页入场、连续点击开信、打招呼的失败重试与投送动画、横向溢出、底栏层级、信纸比例、群聊回放顺序和部分列表、弹窗状态。结果下方另列阿拉伯语界面中检测到的拉丁文字，包含品牌、用户昵称和用户内容，需人工判断。真机键盘、相机、麦克风、跨设备直播和交易需单独验证。

## 页面导航和手势复测

- 在可滚动页面，从左侧 24 点内向上、向下或斜向拖动，应能滚动而不会退页。松开后从相同区域明确向右滑动，应跟手返回。阿拉伯语从右侧向左滑。输入框、信纸和 Live 轮播保留各自手势。可用 Doemet-UI 的 `testScrollAndEdgeBack` 和 `testScrollAndEdgeBackArabic` 在已登录的 SE 模拟器上复测。
- 从[我的](http://127.0.0.1:5173/tests/screens.html?page=profile)打开设置，滚动列表并进入隐私政策。点击返回或从屏幕左边缘向右滑动，应回到刚才的列表位置。短拖松手回弹。切换底部标签和同页筛选不会推入新页。[阿拉伯语预览](http://127.0.0.1:5173/tests/screens.html?page=profile&lang=ar&safe=1) 从右边缘向左滑动。
- 在[邮箱](http://127.0.0.1:5173/tests/screens.html?page=email)填入邮箱并继续，侧滑回到邮箱步骤。邮箱保留，密码清空。资料引导逐步返回，首步不可通过侧滑退出账号。
- 打开[信纸轮播](http://127.0.0.1:5173/tests/screens.html?page=write&card=1&paper=1)或[阿拉伯语版](http://127.0.0.1:5173/tests/screens.html?page=write&card=1&paper=1&lang=ar&safe=1)。`PaperCarousel.vue` 默认停留 4.2 秒再换纸，支持首尾循环、横滑吸附、箭头和播放控制。手动浏览后暂停，系统开启减少动态效果时默认不自动播放。滑动只改变预览，应用和解锁需要单独确认。从钱包返回时保留预览并暂停。
- 从信纸标题栏向下拖动可收起面板。浏览器有上一条应用内历史时，返回优先关闭顶层弹窗，不能通过隐藏弹窗绕过提交中的取消限制。
- 普通返回复用导航栈内的原页面和图片，恢复滚动位置。信件已读、收藏、联系申请和草稿等操作直接更新相关页面。拉黑成功后清除旧预览与缓存，再次展示页面时重新读取。解除拉黑时直接移除列表中的对应用户。退出或切换账号时释放原账号页面。实时会话在回到前台时重连，消息和列表按原有周期更新。
- `src/services/navigation.js` 通过 Vue Router 的历史位置判断方向，最多留存六层只读页面预览供侧滑使用，刷新后按返回入口回退。`gestures.js` 处理方向、距离、释放速度和中断。`src/styles/navigation.css` 负责层次和弹窗动画。系统选择减少动态效果时直接切换。旧版浏览器不支持离散 CSS 过渡时，弹窗关闭可能直接隐藏。

## 首页开信复测

首页 Moments、Saved、Mine 可点按或横滑，阿语反向。Saved 只循环收藏的动态，Mine 只展示本人发布，切回 Moments 保留服务端当日进度。个人中心的 Saved 使用独立页面，包含动态与信件。本人动态点击卡片或 My moment 后进入详情，可收藏、修改图片和正文或确认删除。

刷新[发现页独立预览](http://127.0.0.1:5173/tests/screens.html?page=discover)，五载体汇聚后打开信封，首条动态从信封中展开，约 2.1 秒。点击卡片可跳过，切换底栏再回来不会重播。点击 Next post 只播放约 0.78 秒的开信动画，连续点击只切换一条。开启系统的「减少动态效果」后直接显示动态。

[模拟慢图](http://127.0.0.1:5173/tests/screens.html?page=discover&slowPhoto=1) 会延迟加载第二条的照片。信封在揭开前最多额外等待 0.6 秒，之后仍可查看正文，图片失败可重试。`MomentDelivery.vue` 与 `delivery.css` 控制信封分层、五载体轨迹和照片展开。

首页作者后统一标注 Public moment。更多按钮位于收藏外侧，仅提供举报动态及取消。Profile 的 Options 对笔友和陌生人都只显示举报用户、拉黑和取消。

## 信箱复测

[Letters 在途列表](http://127.0.0.1:5173/tests/screens.html?page=inbox%3Fbox%3Dtravelling&lang=en) 与首页复用横滑交互。Inbox、Travelling、Bottles 的选中背景和列表同步切换。阿拉伯语镜像，竖向滚动不会切栏，边缘返回时保留原列表。

Travelling 按交接包实际分类列表展示。寄出行显示载体图标、收件人和投递状态，打开后可查看原卡片、到达时间及可用的取消操作。寄来行显示头像、发件人和剩余时间，点头像看资料，点其他区域看行程。信件到达前不显示正文和照片。收到的 Whisper 在 Inbox 逐步展开。Bottles 保留自己的待审记录和公开列表。

## 世界广场复测

从 Live 打开 World plaza。广场通过 `plaza?room=world` 读取可见消息，最近 12 条分三排滚动，右上角可暂停或查看历史。暂停只控制消息，篝火仍会燃烧。历史头像在打开列表时加载。点击气泡可看正文和作者资料。

在[英文广场](http://127.0.0.1:5173/tests/screens.html?page=world)和[阿拉伯语广场](http://127.0.0.1:5173/tests/screens.html?page=world&lang=ar&safe=1)检查小屏、键盘和安全区。独立布局预览使用服务端的 21 条交接历史，实际账号仍按可见范围取数。可另查[空广场](http://127.0.0.1:5173/tests/screens.html?page=world&empty=1)。

`PlazaCampfire.vue` 按原插画比例定位火焰、余烬和暖光。切后台时暂停绘制，退出广场时移除监听与动画帧。系统减少动态效果时显示原始插画。

## 直播与离线房间复测

列表沿用 [s250 直播首页](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=54-2)。375 × 812 下首张封面为 309 × 462，卡片间距 12，底部只展示昵称与箭头。列表和房间使用同一状态。正在推流时列表显示 Live，详情收到视频前显示 Connecting。离线时显示 Offline 和房间封面。三间预置房分别为 Theo、Sofia、River。

- [Live 轮播](http://127.0.0.1:5173/tests/screens.html?page=live&lang=en)与[阿拉伯语版](http://127.0.0.1:5173/tests/screens.html?page=live&lang=ar&safe=1)均使用 `LiveCarousel.vue`。至少有两间房时，卡片停留 4.2 秒后自动切换。手指按住时暂停，滑动结束后重新计时。点击进入对应房间，返回时保留原位置。自动播放不会重新读取列表或进入房间。
- World plaza 入口与广场详情共用 `PlazaCampfire.vue`。缩略图使用原来的 `plaza.png`，仅在火焰周围绘制火光和余烬。离开页面时停止绘制。系统开启「减少动态效果」后不自动切换封面，火焰使用静态插画。

进入第二个标签 Live，横向滑动选择房间。点击右上角进入 [Go live](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=57-2)。点 Add cover 从相册选图，也可留空使用相机画面。填写标题后点 Check camera & mic 请求权限，进入[私密预览](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=63-2)。Only you 表示仅本机可见，可重拍或更换封面。点击 Start live 才上传选定的封面并创建房间。直播中切换摄像头保留当前房间、麦克风静音状态和观众连接。点击 Pause & leave 后，主播在原房间有 60 秒恢复时间。点 Resume live 后先申请媒体权限，恢复原房间并保留聊天、禁言和浏览量。确认 End live 或倒计时结束时关房。

- [观众观看页](http://127.0.0.1:5173/tests/screens.html?page=room/watch) 对应 [s251](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=56-2)。预览用交接素材作为画布视频帧。检查默认静音、声音切换、轻点空白画面隐藏和恢复评论、点开长评论、爱心回显及举报入口。另可查看[等待首帧](http://127.0.0.1:5173/tests/screens.html?page=room/watch&connecting)、[房间已结束](http://127.0.0.1:5173/tests/screens.html?page=room/watch&ended)和[阿语观看页](http://127.0.0.1:5173/tests/screens.html?page=room/watch&lang=ar&safe=1)。眼睛旁的数字使用服务器返回的累计浏览次数。心跳、重连和进入资料后返回不会重复计数。
- [视频推流界面预览](http://127.0.0.1:5173/tests/screens.html?page=host&broadcast) 使用隔离的画布视频检查主播布局，不会公开开播。主播可切换摄像头、静音、暂离或确认结束。点击眼睛查看在线观众，可禁言、解除禁言或移出。观众看到累计浏览量。离线时隐藏扬声器，封面和聊天仍可用。只有无可见房间时才展示空态。观众可以切换声音、评论和举报。退出视频直播或切入后台后释放主播设备。真正的跨网络连接还需单独验证网络可达性。
- [独立房间预览](http://127.0.0.1:5173/tests/screens.html?page=room/theo) 会逐条显示历史，点击文字进入消息详情。上滑回看时可按 Latest messages 回到底部。进入真实房间会读取最近 80 条，每 1.8 秒同步一次。用户选择减少动态效果时直接显示历史。
- [选择直播封面](http://127.0.0.1:5173/tests/screens.html?page=host&cover=1)与[开播前检查](http://127.0.0.1:5173/tests/screens.html?page=host&ready=1)使用本地图片和合成媒体流。另有[空列表](http://127.0.0.1:5173/tests/screens.html?page=live&empty=1)及[阿拉伯语房间](http://127.0.0.1:5173/tests/screens.html?page=room/sofia&lang=ar&safe=1)。
- `src/views/LiveView.vue` 和 `src/App.vue` 保留列表位置。`src/components/CreateRoom.vue` 处理封面、采集授权与开播表单。`src/views/CommunityView.vue` 与 `src/services/stream.js` 管理进退房、同步及重试。`src/components/LiveChat.vue` 负责回放、输入和按账号与房间暂存未发送的文字，离开当前标签页后不保证恢复。`SafetyMenu.vue` 复用举报和拉黑。`src/styles/flow.css`、`src/services/ar.json` 和 `public/assets/room-*.svg` 提供布局、阿拉伯语和本地图标。
- `../Service/scripts/live-rooms.json` 供开发库导入和独立布局验收共用，`tests/screens.js` 检查回放顺序和输入区位置。正式数据已迁移，禁止向已有记录的正式库重跑全量导入。服务端数据库结构、导入方式和接口见 [Service 文档](../Service/README.md)。


## Profile 打招呼

[独立投送验收](http://127.0.0.1:5173/tests/screens.html?page=person/luna) 使用隔离页面，操作不会写入实际账号。在 Profile 点击 Connect，填写介绍后发送。确认提交后，文字随信纸折起，五个载体向对方头像飞去，最终显示待接受和发送的原文。点击可跳过动画。系统启用减少动态效果时直接显示申请状态。使用 [&lang=ar&retry=1](http://127.0.0.1:5173/tests/screens.html?page=person/luna&lang=ar&retry=1) 检查阿拉伯语首次失败、保留输入与再次发送。
