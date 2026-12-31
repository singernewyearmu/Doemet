# Doemet Service

正式环境见[部署、验收和回滚说明](./deploy/README.md)和[公网就绪检查](https://clientbackend.doemetbright.online/health/ready)。线上由 systemd 管理。下方 npm 启动与初始化命令仅用于本机。

## 本机服务

本目录提供 Doemet 的本机开发服务。采用 Node.js 24、Fastify、MySQL 8.4、EJS 和 WebSocket。使用《社交后台部署手册》提供的 6 份原始迁移、模型与黑盒验收脚本，业务处理器按 Doemet 需求编写。这里只实现当前联调涉及的功能，未覆盖手册列出的全部 299 个 HTTP 方法与路径组合。

- [打开管理后台](http://127.0.0.1:3200/admin) · [服务存活](http://127.0.0.1:3200/health/live) · [数据库就绪](http://127.0.0.1:3200/health/ready)
- API 根地址为 `http://127.0.0.1:3200/api/v2/`。项目早期方案中的 `/v1` 仅用于讨论。本机对接以这里的路径及 [专项测试](./tests/doemet.mjs) 为准。
- 后台使用 [本机凭据](./.local/dev.env) 中的 `ADMIN_EMAIL` 和 `ADMIN_PASSWORD`。App 使用 [项目约定](../AGENTS.md) 的指定账号或另行注册的本地账号。二者登录入口不同。
- 服务只监听本机。MySQL 禁用 TCP 和 X Plugin，使用项目私有目录内的 Unix 套接字。未修改系统 MySQL 配置、创建开机启动项或开放局域网端口。真机上的 `127.0.0.1` 指向手机自身，当前地址不能直接用于真机。

## 常用操作

在本项目的 `Service` 目录内执行。当前 Mac 已完成初始化。日常启动不需要重新安装依赖或建库。

```sh
npm start
npm run status
npm run smoke
```

| 命令 | 行为 |
| --- | --- |
| `npm start` | 启动本项目 MySQL 和 API 后台进程，等到就绪检查通过。重复执行不会新开第二套服务 |
| `npm run status` | 检查本项目进程、数据库、结构基线和 Doemet 应用 |
| `npm stop` | 先关闭 API，再停止本项目的 MySQL，保留本地数据。重启电脑后用 `npm start` 恢复 |
| `npm run smoke` | 使用本机开发库登录固定账号，读取资料、好友、会话、商品和报价，再登录管理端并退出。会保留登录记录和已撤销的会话，不发信、不产生交易 |
| `npm test` | 在 `127.0.0.1:33990` 运行手册原版普通和并发验收，再用独立的临时库及随机本机端口测试 Doemet。测试结束关闭测试端口并移除本轮创建的临时库与临时账号 |
| `npm run dev` | 已启动数据库时，在前台调试 API。不能与后台进程同时占用 3200 端口 |

在新的 Apple 芯片 Mac 上，先安装 Node.js 24，保留上一级的项目规范，执行以下命令。首次安装需要联网获取锁定依赖和 MySQL 官方 macOS ARM64 安装包，安装脚本校验压缩包的 SHA-256。路径过长时 Unix 套接字无法创建，请使用较短的项目路径。

```sh
npm ci
npm run setup
npm start
npm test
```

[初始化脚本](./scripts/setup.mjs) 在空库依次执行 [原始迁移](./prisma/migrations)，非空库先校验结构。开发库附加 [Doemet 表](./scripts/doemet.sql)。重复初始化会保留已存在的账号和业务记录。服务使用 mysql2 直接执行参数化 SQL，当前不依赖 Prisma Client 或 Prisma 的迁移历史。

## 开发数据和凭据

| 位置 | 用途 |
| --- | --- |
| `admin_v2_dev` | 87 张手册基础表及 11 张 Doemet 扩展表，保存每日推荐进度、草稿、慢信、信纸权益、公开漂流瓶、动态 Reply、幂等及收藏操作、广场和直播记录 |
| `admin_v2_test` | 手册验收专用，87 张表、796 列、342 个索引、188 条外键。A/B 两个应用独立，每轮普通和并发脚本合计新增 8 位测试用户 |
| `check_` 加随机后缀的临时库 | 专项测试专用。测试余额和快进投递只写入本轮临时库 |
| `.local/dev.env` | 本机应用编号、应用密钥、管理员邮箱、管理员密码和开发库应用密码 |
| `.local/test.env`、`.local/demo/`、`.local/mysql-root` | 验收库连接、测试应用与初始化专用凭据。日常 API 使用仅限单库的读写账号 |
| `.local/data/`、`.local/mysql/` | 本机数据库和程序文件。迁移项目时先停服并备份整个私有目录，勿单独删除密码文件或数据文件 |
| `.local/service.log`、`.local/mysql.log` | 服务日志和数据库日志。启动异常先检查端口、目录权限与这两份日志 |

`.local/` 和 `node_modules/` 已由 Git 忽略。不要把本地密钥、数据库目录、测试种子文件或管理凭据提交、发送到前端或打进安装包。用于本机 HTTP 调试的 App Key 无法替代用户级授权。

开发库首次初始化时建立 5 份账号资料。固定账号与 Nora Ellis、Liam Carter 互关，每个会话各有一条文字消息，另有一条收到和一条发出的连接申请。初始钻石数为零。7 档商品 ID 按项目规范录入，实际购买界面的价格与币种仍需从 Apple 获取。

## 客户端接入

下表路径相对 `/api/v2`。H5 代理和旧版使用 `X-App-Id` 与 `X-App-Key`。新版 iOS 使用 `X-App-Id` 与 `X-Doemet-Client-Token`，两类凭据不能同时提交。除启动、公开配置、注册、登录、刷新外，还需带 `Authorization: Bearer <accessToken>`。成功响应读取 `data`，失败读取 `error.code`，追踪编号在 `meta.requestId` 和 `X-Request-Id`。图片内容接口返回二进制。时间按 UTC 存储，客户端按返回的时区展示。

| 环节 | 当前入口和约束 |
| --- | --- |
| 启动和登录 | `GET /bootstrap`、`GET /features/:key`、`POST /auth/register`、`POST /auth/login`。登录提交 `email`、`password`，注册另需 `adultConfirmed=true`，可附 `displayName`。账号不存在或密码错误返回 401 |
| 单设备登录 | Doemet 同一账号仅保留最后一次成功签发的登录会话。邮箱和 Apple 登录在同一事务内撤销旧会话，旧设备的访问和续期都会被拒绝。`GET /session` 用于检查当前登录状态。收到 `401 SESSION_REPLACED` 时清除旧会话并返回登录页。安装凭据更新和正常续期不替换登录会话 |
| 会话和资料 | `POST /auth/refresh`、`POST /auth/logout`、`GET/PATCH /users/me`、`GET /onboarding/config`、`GET /onboarding/me`、`POST /onboarding/draft` 与 `/onboarding/complete`。访问令牌 30 分钟，刷新令牌最长 30 天，刷新后旧令牌失效。首次引导从 `revision=0` 开始，三步均可跳过。推荐要求简介和至少一个兴趣 |
| 连接和私聊 | `GET /users`、`GET /users/:id`、`PUT/DELETE /users/:id/follow` 和 `/block`、`GET /users/me/friends` 与 `/blocked`、`POST /users/:id/requests`、`GET /users/me/requests`、`POST /users/me/requests/:id/accept`、`/reject` 或 `/cancel`。`GET/POST /conversations`、`GET/POST /conversations/:id/messages`、`POST /conversations/:id/read`。发送文字用 `externalId` 防重 |
| 动态和联系 | `GET /discover?scope=all\|mine\|saved`、`POST /discover`、`GET/DELETE /discover/:id`、`PUT/DELETE /discover/:id/like` 与 `/favorite`。`POST /discover/:id/reply` 提交 `requestId` 和 `body`，`GET /replies` 查看待回复，`POST /replies/:id/answer` 需要真实正文，`/decline` 拒绝。每对用户只允许一条待回复。互关或已回复可持续私聊，拉黑优先 |
| 图片与举报 | `POST /media/upload` 使用 multipart 的 `file` 字段，单图至多 5 MiB，仅 JPEG、PNG、WebP，校验类型及文件签名。`GET /media/:id` 与 `/content` 检查归属、可见范围及拉黑关系。`GET/POST /reports` 支持用户、动态、私信、已送达信件、公开漂流瓶、广场消息和直播 |
| 投递和信箱 | `GET /letters/cities`、`POST /letters/quote`、`POST /letters`、`GET /letters?box=inbox\|travelling\|sent`、`GET /letters/:id`、`POST /letters/:id/read` 与 `/cancel`。发送重试复用 `requestId`，修改正文重新生成编号。已到达不能取消 |
| 漂流瓶 | `POST /bottles` 需 `confirmPublic=true`、`topic`、`body` 和 `requestId`。`GET /bottles?scope=mine` 查看本人记录，`GET /bottles` 和 `GET /bottles/:id` 查看审核通过的署名公开内容。后台人工通过后公开 |
| 信纸与钱包 | `GET /wallet`、`/wallet/products`、`/wallet/transactions`、`/letters/papers`。`POST /letters/papers/unlock` 传 `expectedPrice=200`，一次解锁三款。数据库的 `COIN` 在 Doemet 中表示钻石。`POST /wallet/apple/purchases` 接收 `productId`、`transactionId` 和 Base64 编码的 `receipt`，可选 purchasedAtMs 辅助匹配队列记录。正式与沙盒交易均在 Apple 验票并确认归属后返回到账余额和流水，按环境与收据交易编号去重。沙盒收支与信纸权益独立，不计入正式收入 |
| 通知与同步 | `GET /notifications`、`POST /notifications/:id/read`、`GET /realtime/unread`。`POST /realtime/ticket` 带 `deviceId`，使用返回的 `path` 和子协议 `rt.<ticket>` 建立 WebSocket。票据 30 秒内仅用一次。单进程每 2 秒同步私信和通知未读数，收到事件后发送 `{"type":"ack","eventId":"原事件编号"}`，不传正文 |
| 管理后台 | `/admin` 仅开放本机 Doemet 平台管理员。支持查看用户和余额、会话与送达统计、审核公开瓶、受理举报、切换动态发布及查看最近操作。写入表单校验来源、会话、CSRF 和版本 |
| 群组 | 手册 A/B 测试库开放建群与群内文字消息。Doemet 的 Live 群聊用独立的房间权限和公开消息接口 |

### iOS 自动接入

1. 原生端使用 `X-App-Id: 83293368`，向 `POST /auth/ios/challenge` 提交 `publicKey`，格式为 P-256 公钥的 SPKI DER 标准 Base64。返回的 `challenge` 仅可用一次，90 秒后失效。
2. 原生端用安装私钥对 `doemet.ios.v1:83293368:` 和挑战拼成的 UTF-8 内容签名。向 `POST /auth/ios/session` 提交 `challenge` 和 `signature`，签名采用 ECDSA SHA-256、DER 标准 Base64。两步都只使用应用编号，不附带登录令牌、应用密钥或客户端凭据。每个入口按 IP 独立限频。
3. 成功后返回 `clientToken` 和 `expiresIn`。服务器只在内存保留凭据摘要、应用编号和过期时间。客户端凭据失效返回 403 和 `CLIENT_SESSION_EXPIRED`，此时业务尚未执行。客户端只允许自动重试一次。
4. 这是公开客户端接入，验证签名仅确认持有对应私钥。用户数据、私信、媒体及实时接口仍需原有用户会话及权限。管理后台与 Apple 登录保持独立。

### 首页每日推荐

完成或跳过资料设置后，通过 `GET /discover?scope=all` 获取今天从当前位置开始的推荐。每天最多 8 条，跳过本人、隐藏、拉黑和不可见内容。优先选择没有往来的不同作者，其次为有申请历史、尚在等待处理和已建立联系的作者。同一优先级按兴趣、话题、账号和推荐日排序。已有批次保留当前位置和已跳过的记录，只在未看部分调整关系顺序或剔除失效内容。服务器按账号时区在次日零点切换，未设置时使用 UTC。同一账号跨设备共享进度。Mine 和 Saved 仍独立读取。

每条返回 `dailyPosition`、`dailyTotal`、`resetsAt` 和 `serverNow`，时间为毫秒。点击下一条时向 `POST /discover/next` 提交当前卡的 `currentId` 和 `resetsAt`。仅当批次和当前位置都匹配时前进。重复提交、旧批次请求只同步最新位置。最后一条继续显示，客户端提示明天再来。

`scripts/share-moments.sql` 按动态、作者及发布状态核对指定的 9 条内容。`scripts/preset-profiles.mjs` 结合 `scripts/moments.json` 补齐无登录身份的预置人物资料，保留交接包原文和已有设置，静态年龄不写入生日。公开选集的作者可以接收好友申请。仅出现在直播或广场的导入作者仍只向普通账号开放公开资料。选集标记不授予私信或直接回复权限，不自动接受申请。

`GET /users/:id` 只展示允许公开的资料。双方有待处理的申请时，`request` 返回方向和原文。其余状态由 `requestRetryMs`、`requestClosed` 或 `expiredRequest` 表示。提交时服务端重新校验当前关系、拉黑、冷却和申请上限。

### 本机交接版本

`npm start` 补齐开发库缺少的表，`npm run handoff` 在开发库导入交接内容并同步账号的媒体引用，保留可见范围与已编辑的资料。两套手册验收环境与 Doemet 专项随机库独立。社区消息不经过群聊表，直播间没有私人通话或送礼。

| 场景 | 接口和状态 |
| --- | --- |
| 草稿 | `GET /drafts`、`PUT /drafts`、`DELETE /drafts/:requestId` 按应用和账号隔离。`id` 标识草稿，`requestId` 标识当前内容版本，`previousId` 标识上次已确认版本。并发编辑保留两个版本。投递成功在同一事务中清除对应版本，重复上传不会恢复已寄出的草稿。 |
| 隐藏信件 | `PUT /letters/hidden` 接收 `ids`，每批最多 100 条。只隐藏本人信箱中的已到达或已撤回信件，对方仍保有自己的副本。 |
| 选项 | `GET /onboarding/config` 下发兴趣。`GET /letters/papers` 下发主题、载体字数、费用、信纸价格和当前账号权益。 |
| 资料 | `GET /onboarding/me` 读取 `draft` 与 `revision`，保存步骤用 `setupStep`。生日保存在本人资料，年龄与学校分别受 `showAge` 和 `showSchool` 控制。 |
| 申请 | `POST /users/:id/requests` 提交 1 至 240 个字素的 `message` 与 `requestId`。每日 UTC 上限 10 个，7 天过期。取消和主动移除后 24 小时冷却。`DELETE /users/:id/connection` 解除联系。 |
| 信件 | `GET /letters/papers` 返回权益、字数和价格。报价后将 `expectedPrice`、`expectedZone` 和 `expectedArrivalAt` 原样回传。状态不明确时查询 `GET /submissions/:requestId`。`PUT/DELETE /letters/:id/save` 收藏或取消，`GET /letters?box=saved` 查询收藏。`POST /letters/:id/recall` 仅限首次送达或展开后 10 分钟。 |
| 公开瓶 | 每人只能有一个待审瓶，超过 24 小时标记延迟。`DELETE /bottles/:id?status=pending` 取消待审，`status=published` 删除已公开内容。 |
| 广场 | `GET/POST /plaza` 支持文字、表情与录音，上传录音使用 multipart 和查询参数 `requestId`。`GET /plaza/:id/audio` 按可见性取音频。直播评论带 `room`。 |
| 直播 | `GET/POST /live` 查看或创建。`POST /live/:id/sync` 同步心跳、成员和 WebRTC 信令，`/control` 支持离开、禁言、解除禁言、移出及结束。真实主播心跳超时 25 秒转为暂离。真实视频房暂停 60 秒可恢复，预置离线房没有截止时间。本机无外部 STUN 或 TURN，后台可从直播举报紧急停播。 |
| 注销 | `POST /users/me/delete` 需要 `confirm=true`。邮箱账号（含固定测试账号）复核密码，Apple 账号重新授权。通过后立即停用账号、撤销所有会话并创建待处理工单，返回 `pending`。最终清理由运营处理。 |

### 最短寄信流程

1. 按 [登录检查脚本](./scripts/smoke.mjs) 读取本机配置并登录。通过 `GET /users/me/friends` 选一位好友，用其真实 `id` 作 `recipientId`。
2. 向 `POST /letters/quote` 提交 `recipientId` 和 `carrier`，展示 `arrivalAt`、`zone` 和 `expectedPrice`。点击确认时提交下方请求体，替换其中两个示例编号。照片上传成功后可加 `mediaId`。
3. 新客户端使用 `GET /letters?box=travelling&journey=1` 获取收发双方的在途信，详情使用 `GET /letters/:id?journey=1`。未送达的来信只返回行程及发件人信息，不能读取正文、媒体和信纸。渐显 Whisper 在 Inbox。旧版未传 journey 时仍仅查看自己寄出的在途信件。未到达时可取消，重复取消只退一次。投递任务每 3 秒处理到期记录，服务重启后补投。收件人离线不影响到期时间。

```json
{
  "requestId": "<本次操作的 UUID>",
  "recipientId": "<好友 ID>",
  "carrier": "letter",
  "paper": "classic",
  "body": "How was your day?",
  "expectedPrice": 0
}
```

### 本机联调采用的业务假设

- Letter 免费，按收件人当地次日 09:00 投递。Whisper 免费，从发送开始按完整字素在 6 小时内逐步揭示，全部揭示前不返回照片。首次展开前可取消，之后十分钟内可撤回。
- Pigeon 每封 10 钻，2 小时加城市中心距离每 500 公里 1 小时，按比例向上取整至分钟，最多 12 小时。当前提供 10 个联调城市。Bat 每封 10 钻，按发件人时区从 18:00 至次日 06:00 累计飞行 2 小时。
- 拉黑会撤销双方联系、取消在途信件、退还相应投递费用。解除拉黑不会自动恢复关系。
- 本地动态发布直接可见，公开瓶则必须人工审批。未接入生产内容审核、24 小时审核时限告警、真实身份核验、最终数据清理、APNs 或云存储。正式环境也存在这些功能限制，接入真实用户前须分别验证。

## 验证依据

[手册验收脚本](./tests/acceptance.mjs) 原样保留，普通模式 30 次请求、并发模式 33 次请求。[Doemet 专项](./tests/doemet.mjs) 另行检查权限、图片隐藏、实际回复建联、动态分栏、跨夏令时投递、并发扣钻和退款、信纸解锁、拉黑、一次性票据、后台 CSRF 及配置冲突。验收通过代表这些场景已验证，不代表全接口、生产容量或 iPhone 真机验证完成。

### 带封面直播与离线房间

- 每次换封面生成独立的小写 UUID，使用 `POST /media/upload?liveCoverId=<UUID>` 上传。回执丢失时用 `GET /media/live-cover/<UUID>` 查询本人的有效图片，只有返回 `id: null` 才补传。相同编号和文件重复提交返回原图编号，不同文件返回 409。未携带该参数的上传沿用原行为。
- 开发库的 `npm run handoff` 保留 Theo、Sofia、River 三个预置离线房间、24 条预置房间消息和原广场历史。房间与动态照片独立，头像和原媒体保持不变。
- 上传本人的封面图片后，向 `POST /live` 提交 `mode=video`、`title`、`coverId` 和 `requestId`，同一次创建重试复用请求号。列表和同步响应通过 `videoLive` 判断是否播放视频。保留旧客户端接口兼容。
- 进房调用 `POST /live/:id/sync`。每个房间页面使用一个 `viewId`，重连延用该编号，每次连接使用独立的 `visitId`。只有正在采集的主播端传 `broadcasting=true`。累计浏览次数 `viewCount` 排除主播、心跳和信令，`memberCount` 是当前人数。主动离开使用 `leave` 并附带连接编号和推流标志。主播眼睛按钮显示成员中除本人外的在线观众。
- `POST /live/:id/control` 使用 `pause` 和当前 `visitId` 暂离，60 秒内用 `resume` 和新的 `visitId` 恢复，后续心跳沿用新编号。列表和同步返回 `startedAt`、`serverNow` 和 `offlineUntil`。重启保留已有截止时间，超时即禁止访问。主播暂离页提交 `end` 时附本次截止时间。观众管理使用 `mute`、`unmute`、`kick`，恢复后仍沿用原房间号、禁言、移出记录、浏览量和聊天。
- `GET /plaza?room=<房间编号>` 返回最近 80 条可见消息，按时间从旧到新。向同一路径 POST 时提交 `body` 和 `requestId`。成员须在最近 25 秒内同步过，服务端检查拉黑、房间状态、禁言和重复提交。无房间参数时沿用世界广场。

