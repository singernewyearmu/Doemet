# Doemet 正式服务

当前服务器为 `43.162.95.27`，应用编号为 `83293368`。首个版本为 `20261223-01`。Doemet 与同机服务共用 SSH 登录入口和 Nginx 主进程，独立使用域名、证书、进程、运行时、数据目录和数据库。CPU、磁盘、网络与主机管理员权限仍然共享。

| 用途 | 地址或位置 |
| --- | --- |
| 公网 | [存活](https://clientbackend.doemetbright.online/health/live) · [就绪](https://clientbackend.doemetbright.online/health/ready) |
| API | `https://clientbackend.doemetbright.online/api/v2/`，包含应用头 X-App-Id、X-App-Key。用户接口另需 Bearer 会话 |
| 实时 | `wss://clientbackend.doemetbright.online/api/v2/realtime`，先登录领取一次性票据 |
| 管理 | `/admin/login` 仅服务器本机可访问。表单要求原始 HTTPS 域名，登录 Cookie 使用 Secure、HttpOnly 与 SameSite=Strict |
| 网关 | `/etc/nginx/conf.d/doemet.conf`，HTTP 仅用于证书验证和 HTTPS 跳转。Certbot 使用 `/var/www/doemet-acme` 与已有续签定时器 |
| 版本 | `/opt/doemet/current` 指向 `/opt/doemet/releases/<版本>`，安装包留在 `/opt/doemet/install` |
| 应用 | `doemet.service` 使用 doemet 用户，Node 24.24.0，仅监听 `127.0.0.1:3286` |
| 数据库 | `doemet-db.service` 使用 doemet-db 用户，MySQL 8.4.13，数据位于 `/var/lib/doemet-db`。禁用 TCP，使用 `/run/doemet-db/mysql.sock` |
| 运行时 | `/opt/doemet/runtime/node` 和 `/opt/doemet/runtime/mysql/usr` 独立安装，升级时单独维护 |
| 备份 | `doemet-backup.timer` 每天按服务器时间 04:35 运行，文件在 `/opt/doemet/backups`。完整性校验成功后清理本任务超过 14 个整日的备份。当前仅有本机副本 |

## 直播暂离和信箱双向旅程

`20261229-live-01` 包含 `20261229-letters-01` 的信箱升级。新旧信箱接口按 journey 参数兼容。直播发布包额外包含 `scripts/live-pause.sql`。

1. 核对当前服务目录和真实直播状态，备份 Doemet 正式库并校验压缩包。
2. 切换服务前在目标数据库执行 `scripts/live-pause.sql`。该脚本可重复执行，只给 doemet_live_chat 增加可空的 offline_until 字段。新装库已在建表脚本中包含此字段。回退到旧代码时保留这一列。
3. 依照下方更新步骤切换，核验文件哈希、进程目录和就绪检查。验证三间常驻离线房的 offlineUntil 均为空。在隔离库验证恢复、过期、跨设备迟到请求及禁言移出，避免在正式服额外开播或增加浏览。

## 带封面直播、动态照片与本人编辑

版本 `20261228-live-moments-01` 已启用以下增量更新。已有正式库只进行定向迁移。

1. 备份并校验数据库。在切换服务之前，使用管理员连接目标库，执行 scripts/doemet.sql 中 doemet_live_views 的建表语句。首次启用前在事务内执行 scripts/backfill-live-views.sql。旧库仅能核对每位观众最后一条有效进房记录。新版本启动后无需重复补录。
2. 发布内容另含 scripts/active-chats.mjs、live-rooms.json、live-covers、moment-photos.mjs、moment-photos、connection-avatars.mjs 和 backfill-live-views.sql。旧库按顺序执行 syncActiveChats、syncMomentPhotos。每项先在事务内核对再提交，重复执行应为零变更。保留历史头像、房间编号、非预置消息、收藏和推荐进度。
3. 核对列表的 videoLive、hostOnline、封面和媒体读取，使用隔离库验收采集、信令、关闭、重新进房的 viewCount 和本人动态 PUT。避免为验收额外增加正式房间的浏览数。

## 固定账号的首页和信箱展示

2026-12-28 已部署 `20261228-letters-01`。正式库没有改表。版本切换前的快照、校验文件、脚本及本批写入编号保存在服务器的 `/opt/doemet/backups/account-checkpoints/83293368-before-letters-20261228T031339Z/`，仅 root 可读。该备份与此前测试前的检查点分开保留。

- [账号布置脚本](../scripts/account-showcase.mjs) 是独立的一次性运维操作，不随服务启动。固定邮箱、备份中的内部编号和预置角色均须匹配。批次 `letters-20261228-v1` 提交后由 `doemet_actions.accountLayout` 标记。再次执行直接返回，保留用户之后的删除、撤回和解除关系操作。
- 个人动态以 `fixture` 和 `previewFor` 限制读取。三次收藏是对现有动态的真实收藏，按通常规则更新汇总数量。没有变更每日推荐顺序或指针。
- 专属瓶子使用 `preview` 状态，只向具有对应 `bottlePreview` 记录的账号呈现。照片单独建立媒体记录，列表、详情、图片授权和举报使用同一条件。旧版本的公开查询只取 `published`，不会公开这些瓶子。
- 本人置顶的 `preview_pending` 仅供展示，不进入后台审核。用户可以主动撤销，也可直接预览和提交新瓶。新瓶提交成功时，同一事务将原展示瓶标为 `cancelled`。提交失败保留展示瓶，真实的 `pending` 仍限制每人一条。不得将展示记录批量改为公开状态。
- 历史来信、在途信件和申请沿用正式接口与时钟。在途信件会自然送达，待处理申请按 7 天过期。没有改写曾移除的关系、旧会话、钱包流水或信纸权益。

## 图片预览与预置联系人头像

版本 `20261225-photos-01` 沿用原媒体读取权限。列表通过 `GET /api/v2/media/:id/content?size=thumb` 读取长边最多 240 像素的小图，封面使用 `?size=card` 请求长边 960 像素的预览。源文件更小或无法转换时沿用原文件。不传 size 仍返回原件。每次请求先校验可见性，派生图片只在服务进程内短时复用，不需要改库表或迁移原图。

更新时同步 `src/resources.mjs`、两个 package JSON、`scripts/connection-avatars.mjs` 和 `scripts/connection-avatars/` 下的六张素材。按下方部署流程在目标系统运行 npm ci，保留可选依赖。在新版本目录执行 `node -e "console.log(require('sharp').versions.sharp)"`，确认本机的图像处理库可以加载。

对于已完成 `letters-20261228-v1` 布置的固定账号，使用 [笔友头像脚本](../scripts/penpal-portraits.mjs) 单独替换 Samira 和 Liam Carter 的头像。两张写实人像由图像生成工具生成，仅用于预置角色。营火和星空仍用于历史信件、瓶子和其他原有引用。

从该账号已校验的备份中读取原始用户编号，在版本目录执行下方命令。预演只应列出这两位笔友。提交结果包含前后媒体编号，应留存在受限备份目录。重复预演应为零项。

```sh
node --env-file=/etc/doemet/service.env scripts/penpal-portraits.mjs --dry-run "$ACCOUNT_ID"
node --env-file=/etc/doemet/service.env scripts/penpal-portraits.mjs --apply "$ACCOUNT_ID" > "$BACKUP/portraits.json"
node --env-file=/etc/doemet/service.env scripts/penpal-portraits.mjs --dry-run "$ACCOUNT_ID"
```

补图脚本只处理指定预置关系中缺失头像的资料，保留已有头像、用户上传和当前好友状态。执行前先做数据库备份。在服务器版本目录用下方命令核对名单，确认后执行写入并再次核对。数据库连接来自 Doemet 的正式环境文件。

```sh
node --env-file=/etc/doemet/service.env scripts/connection-avatars.mjs --dry-run
node --env-file=/etc/doemet/service.env scripts/connection-avatars.mjs --apply
node --env-file=/etc/doemet/service.env scripts/connection-avatars.mjs --dry-run
```

回退到前一兼容服务版本时，新版客户端仍能读取原图。已补齐的头像是普通媒体记录，无需回退全库。

## iOS 自动接入升级

先更新 Doemet 服务，核对就绪状态后再发布客户端。新增 `src/ios-client.mjs`，同步 `src/identity.mjs` 与 `src/server.mjs`，无需修改数据库、Nginx 或旧客户端的密钥。检查新安装时应先后出现 `POST /api/v2/auth/ios/challenge`、`POST /api/v2/auth/ios/session`、`GET /api/v2/bootstrap` 三个成功请求。未提供应用凭据直接请求 bootstrap 仍应返回 401，只有客户端凭据不能读取用户资料。

一次性挑战和短期客户端凭据由当前单进程管理。服务重启后客户端自动续签。多实例部署前需共享挑战的原子消费与凭据过期状态。此方案没有使用 Apple App Attest，不得将安装签名作为计费、权益或用户身份依据。发布新版 App 后回退服务要保留上述接口，防止已更新的设备中断接入。

## 每日动态升级

简介和兴趣均为可选项。完成或跳过资料设置后，首次进入首页即可获得当日最多 8 条可见动态。优先推荐不同的陌生作者，按账号、兴趣和推荐日排序。修改资料不会重置当日进度。升级时同步 `src/core.mjs`、`src/resources.mjs`、`src/rules.mjs`、`src/social.mjs` 和 iOS 内置 Web 资源。

备份目标库并校验完整性后，仅执行 `scripts/doemet.sql` 中 `doemet_daily_moments` 的建表语句。保留已有表和用户数据。首次迁移时，在事务内运行 `scripts/share-moments.sql`，核实 9 条动态、8 位作者、媒体可读取，确认后提交。新库在导入内容后运行同一脚本。重复执行不会改变已标记的行。不要批量去除交接包作者或内容的隔离标记。

已有内容在备份后，从新版本目录的 `scripts/preset-profiles.mjs` 导入 `fillPresetProfiles`，使用单一数据库连接并在事务内执行。只补齐有明确来源、无登录身份的预置人物。逐一核验 6 项公开资料、两段自述和头像，复跑应为零行。保留原资料、登录用户、申请和推荐进度。新库先运行选集脚本再补资料。

切换服务版本并核验就绪接口后，再发布带有翻页接口的 H5 和内置 Web 资源。若切换失败，恢复上一版服务链接并只重启 Doemet。旧版忽略新增表和标记，无需覆盖用户数据。

## 信纸包和付费投递

发布 `20261228-paper-01` 前备份 Doemet 数据库，并在新版本目录执行一次下列命令。脚本仅升级首版中已启用但值仍为 `off` 的钱包配置，记录新的配置版本。已为 `on` 的库再次执行不会修改版本。若管理员已关闭钱包或配置不符合首版条件，脚本会停止。

```sh
/opt/doemet/runtime/node/bin/node --env-file=/etc/doemet/service.env scripts/enable-wallet.mjs --apply
```

核对 `GET /api/v2/features/wallet` 返回 `enabled=true` 和 `value=on` 后切换服务。关闭任意一个开关时，充值、新购信纸和付费投递均不可用。已购信纸可继续使用，免费写信、取消与退款不受影响。重试付费投递须沿用原请求编号，返回的 `balance` 为发送方的当前余额。

## 共享社区和 Apple 登录升级

切换至本版前先完成数据库备份。已有库在 Doemet 的目标库执行 `scripts/share-community.sql`，为交接包房间记录首次开放时间。新库在建表、导入历史内容后也执行该脚本。重复执行不会推进开放时间，保留此前的用户发言范围。不要清除账号的拉黑、移出或内容隐藏记录。现有三间预置房均离线，核对每间 8 条预置消息与原广场历史。

正式 iOS Bundle ID 为 `com.doemet.app`。将[登录配置](doemet.service.d/apple.conf)安装至 `/etc/systemd/system/doemet.service.d/apple.conf`，确认 `/etc/doemet/service.env` 没有覆盖同名变量。应用只接受该 Bundle ID 对应的 Apple 身份令牌，切换后旧标识的安装包无法使用 Apple 登录。未设置时 Apple 授权返回未配置，邮箱登录仍可用。服务需能访问 `https://appleid.apple.com/auth/keys`。更改签名或团队前，先核对 Apple 用户标识的迁移方案，不按邮箱合并账号。

重载 systemd 并只重启 Doemet 服务后，核对就绪接口。用全新安装的真机验证取消授权、首次明确注册、再次登录。一次性授权和注册凭据保留五分钟，重启后重新发起。多实例部署前需共享并原子消费这些凭据。正式分发前另行配置 Apple 授权撤销所需的密钥和流程。

## 凭据与登录

服务器上 `/etc/doemet` 仅 root 可访问。凭据文件权限均为 0600。不要把内容输出到聊天、提交到 Git、复制到 H5 或随发布包上传。

- `service.env` 仅提供 NODE_ENV、PUBLIC_ORIGIN、HOST、PORT、DATABASE_URL 和 DB_SOCKET。应用账号只拥有 admin_v2_prod 的查询及增删改权限。
- `bootstrap.env` 包含 APP_ID、APP_KEY、ADMIN_EMAIL 和 ADMIN_PASSWORD，供首次初始化和受控查阅。管理员标识采用 `admin@doemetbright.online`，未配置邮箱收发。应用进程不读取该文件。修改文件本身不会轮换数据库中的凭据。
- `mysql-admin.cnf` 供数据库管理员、建表和备份使用。密码与应用账号不同。
- `h5-client.key` 仅供受控的 H5 同源代理使用。经已验证主机公钥的 SSH 通道将该文件配置到本机 `Service/.local/h5-client.key`，目录权限 0700，文件权限 0600，重启代理。轮换或撤销时只操作该应用对应的 H5 凭据，保留 iOS 和平台凭据。

从本机 Service 目录连接。使用本次部署记录的服务器公钥，主机指纹发生变化时先向云控制台核实。以下命令中的私钥文件沿用用户授权的位置。

```sh
ssh -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$PWD/deploy/known_hosts" \
  -i "$HOME/.ssh/vauhub_service_43_162_95_27" root@43.162.95.27
```

## 日常检查

以下命令在服务器执行。就绪检查需要同时通过 87 张平台表的结构基线、11 张 Doemet 扩展表及应用启用状态。服务未就绪时先检查日志，保留现有数据。

```sh
systemctl is-active doemet doemet-db doemet-backup.timer certbot-renew.timer nginx
journalctl -u doemet -u doemet-db -n 40 --no-pager
curl -fsS http://127.0.0.1:3286/health/ready
curl -fsS --resolve clientbackend.doemetbright.online:443:127.0.0.1 https://clientbackend.doemetbright.online/health/ready
systemctl start doemet-backup.service
systemctl list-timers doemet-backup.timer
```

另从服务器以外访问公网就绪地址，确认返回 production 和 ready。无应用凭据请求 bootstrap 应返回 401，公网直接请求管理登录应返回 403。

## 初始化和更新

1. 本机运行 `npm test` 和 `node --test tests/production.mjs`。只打包 `src/*.mjs`、`views/admin.*`、两个 package JSON、六份 `prisma/migrations/*/migration.sql`、`scripts/app-config.mjs`、`scripts/production-init.mjs`、`scripts/enable-wallet.mjs`、`scripts/doemet.sql`、`scripts/share-community.sql`、`scripts/share-moments.sql`、`scripts/preset-profiles.mjs`、`scripts/moments.json`、`scripts/world-plaza.mjs` 及 deploy 下的服务、定时器、备份脚本和配置。排除 .local、密钥、开发数据及 node_modules。
2. 上传到新的版本目录，核对 SHA-256。在该版本内使用独立 Node 路径运行 `PATH=/opt/doemet/runtime/node/bin:$PATH npm ci --omit=dev --ignore-scripts --no-audit --no-fund`。服务进程没有修改版本目录的权限。
3. 仅首次建库时，管理员确认目标库为空后，按目录名依次执行六份 SQL，再执行 scripts/doemet.sql。随后在版本目录执行以下一次性初始化。重复执行只核对已有应用密钥。生产启动不迁移、不创建账号、不写入开发素材。

```sh
systemd-run --quiet --collect --wait --pipe -p WorkingDirectory="$PWD" \
  -p User=doemet -p Group=doemet -p EnvironmentFile=/etc/doemet/service.env \
  -p EnvironmentFile=/etc/doemet/bootstrap.env \
  /opt/doemet/runtime/node/bin/node scripts/production-init.mjs
```

4. 后续更新先备份并记录 `readlink -f /opt/doemet/current`。有结构变化时单独审查增量脚本，非空库不可重跑初始建表。确认版本与库兼容后，在新版本目录执行以下切换。

```sh
ln -s "$PWD" /opt/doemet/current.next
mv -Tf /opt/doemet/current.next /opt/doemet/current
systemctl restart doemet
curl --retry 5 --retry-connrefused --retry-delay 2 -fsS http://127.0.0.1:3286/health/ready
```

5. 网关配置未变时无需重载。若需更新，备份 Doemet 自己的配置，校验 `nginx -t` 通过后执行 `systemctl reload nginx`，核对两个站点前后的健康响应。失败时还原 Doemet 配置，重新校验。不要替换全局配置或重启整机。
6. 应用回滚时，在上个兼容的版本目录重复第 4 步切换并重新验收。首版没有历史版本。数据库恢复应先在独立实例验证备份，核对新增数据后再制定恢复方案，不能直接覆盖在线库。

## 业务数据迁移与客户端

版本 `20261223-02` 在核对原版文件摘要并备份后，仅更新 `src/community.mjs` 并附带 `scripts/world-plaza.mjs`。世界广场按交接角色资料权限读取历史。回退到旧版之前须保留这条可见性限制，否则普通注册账号会读到受限角色的消息。

本次单独执行一次 `node scripts/world-plaza.mjs --apply`，写入 8 位交接角色的 21 条世界广场历史。仅通过 Doemet 服务账号和对应环境运行，不随启动自动导入。脚本核对应用编号、交接标记与登录身份，按固定请求编号跳过已有记录，包括已隐藏的消息。已有直播间消息未改变。后台可按 `room_id='world'` 和 `request_id LIKE 'handoff:world:%'` 核对本批记录，前台显示条数受作者状态、审核和双向拉黑影响。

2026-12-23 已按用户要求将本机 Doemet 开发库中的账号、资料、双向关系、屏蔽记录、动态、媒体、私聊、慢信、房间、群聊历史及相关业务记录一次性迁入正式库。脚本位于 [transfer-business.mjs](../scripts/transfer-business.mjs)，仅用于首次空业务库迁移。导出包含隐私字段和密码哈希，只能通过加密管道传递。导入会校验应用和空表，重新映射应用内部编号，在事务中逐表核对所有行的内容摘要。迁移前后均已备份。已有记录时不可重跑。

共 14 份用户资料、2 个邮箱身份、14 条媒体记录、10 条动态、2 个私聊会话、9 个房间和 67 条群聊或广场消息。保留受限数据原有可见范围，账号实际能看到的数量受拉黑、退房、房间状态等规则影响。未导入开发库的管理员、应用密钥、用户会话、登录日志或支付数据。此迁移没有建立跨环境增量同步。

旧版 iOS 及 H5 代理保留原有密钥校验。新版 iOS 自动接入，详见 [iOS 部署说明](../../iOS/README.md)。应用包和 dist 不包含应用凭据。[H5 的开发和打包预览](../../H5/README.md)默认经本机代理连接正式服务。生产内容审核、APNs 和异地备份仍未接通。

20261230-iap-01 只更新 src/apple-purchases.mjs 和 src/letters.mjs，沿用现有表，无需迁移。发布前先备份校验并按本手册切换，出现异常时回到 20261230-session-01，保留新增账务记录。旧版本不会使用沙盒钱包，切回前应先确认没有在途沙盒付费信件，避免旧逻辑退错钱包。

苹果返回 21007 才向沙盒验票。两种环境统一返回 credited，采用 Apple 收据中的交易编号去重。沙盒订单以 sandbox: 为前缀，状态 sandbox，使用 SANDBOX 钱包，首次购买从当时的正式余额起算。只有验票成功的当前登录会话切换到该钱包，重新登录默认读取正式钱包，新的正式订单也会切回正式钱包。沙盒扣款和信纸不写入正式权益，取消寄信按原流水退款。正式收入仅统计 completed 订单和 COIN 流水。

20261228-wallet-01 使用现有的商品、订单、钱包和流水表，无需迁移。列表展示数据库的配置价。StoreKit 1 支付后，服务端调用 Apple 的 [verifyReceipt](https://developer.apple.com/documentation/appstorereceipts/verify-receipt) 核对收据、应用、账号、商品和交易号。仅收到 21007 才去沙盒核对，沙盒不加正式钻石。同一笔正式交易重复回调只返回已存在的流水和当前余额。Apple 已弃用该验单接口，上架前需用实际商品在设备上联调，后续迁移至 App Store Server API 时应保留交易幂等和账号校验。

2026-12-23 H5 联调复核了原迁移清单中的 26 张表及商品表。按业务字段比对时忽略环境相关的应用内部编号、商品内部编号与维护时间，以及房间访问编号和在线时间。账号、关系、文字、媒体文件、房间成员权限和商品内容相符，无需重复导入。进入房间会更新临时访问状态。完整发信、扣钻、审核和拉黑流程在正式主机上用部署版本与临时隔离库运行，完成后已清理隔离库与临时账号。
