# Doemet Letters 栏目核对

## 页面与操作

Letters 顶部保留 Connections 和写信两个入口。一级分栏依次为 Inbox、Travelling、Bottles。进入 Connections 默认选中 Pen pals，进入资料或信件详情隐藏底栏，返回时保留分栏和滚动位置。

| 栏目 | 列表展示 | 点开后 | 空状态 |
| --- | --- | --- | --- |
| Bottles | 已审核发布的署名公开瓶，按新到旧排列。本人待审瓶以独立行置顶，显示主题和 Pending 或 Delayed。公开卡片显示 80 × 96 圆角图、主题、By 作者和箭头 | On your shore 显示作者、照片和正文。点头像进资料，点照片看大图。已建立联系可 Write，已申请显示 Pending，可申请显示 Connect。只读作者隐藏申请入口。自己的待审瓶可取消，自己已发布的瓶可删除 | 瓶子插画、No bottles here yet 和「Share a thought of your own.」。保留标题旁的小笔，不增加底部发送按钮 |
| Pen pals | 已建立联系且可通信的用户。圆形头像、昵称、单行简介、箭头 | 整行进入资料，可写信或移除笔友 | 信鸽、No pen pals yet、Explore moments |
| Requests | 发给我的待处理申请。头像、昵称、对方介绍摘要、箭头。仅当数量大于零时显示角标 | 资料页展示完整介绍，Accept 在前，Decline 在后。接受后可写信并移入 Pen pals，拒绝后回到原分栏 | 信鸽、No requests yet |
| Sent | 我发出的待处理或已过期申请。显示对方头像、昵称、我发出的介绍摘要和箭头。没有介绍的过期项显示 Expired | 等待中可撤回。过期显示 7 天提示，可重新申请。撤回后列表移除该项，24 小时内服务端禁止重发 | 信鸽、No sent requests |

## 数据和权限

- 公开列表读取 `GET /bottles`，只展示 `published`。从 `GET /bottles?scope=mine` 单独取本人待审记录，超过 24 小时仍未审核时按服务端的 `isDelayed` 提示延迟。公开列表为空时可以同时有本人的待审行和空状态。
- `GET /users/me/friends` 为笔友来源，沿用服务端互关或已获实际回复的联系规则。公开瓶、单向关注和单次申请都不会授予写信权限。
- `GET /users/me/requests` 按发送方和接收方区分方向。以对方 ID 去重，已有笔友优先，已接受、已拒绝、已撤回及收到的过期申请不展示。按 `GET /users/:id` 提供的可见资料显示头像和昵称，不通过昵称匹配。
- 处理关系后只同步受影响的条目和角标。拉黑沿用全局缓存失效机制。验收页的角色与记录只存在于本地隔离环境，正式客户端使用现有接口。

## 设计依据

- Figma [s80 信箱](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=40-2) · [s816 公共漂流瓶](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=51-2) · [s81 连接列表](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=41-2) · [s82 收到的申请](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=45-2) · [已发送的好友申请](https://www.figma.com/design/GaI9I0aQBKuHvO5pgDZqqS/Doemet?node-id=38-2)
- 交接包 [可交互原型](../Doemet开发交接包/standalone/Doemet.html) · [交互源码](../Doemet开发交接包/src/app/app.js) 中的 `publicBottleShelf`、`requestList`、`connectionStatus`、`connectionDetail` · [产品规则](../Doemet开发交接包/docs/产品规则.txt)

## 本地复测

启动 H5 开发服务后可打开 [公开与待审瓶](http://127.0.0.1:5173/tests/screens.html?page=inbox%3Fbox%3Dbottles&pending=1&lang=en)、[漂流瓶空状态](http://127.0.0.1:5173/tests/screens.html?page=inbox%3Fbox%3Dbottles&empty=1&lang=en)、[笔友](http://127.0.0.1:5173/tests/screens.html?page=account%2Ffriends&lang=en)、[收到的申请](http://127.0.0.1:5173/tests/screens.html?page=account%2Ffriends&tab=requests&lang=en)、[发出的申请](http://127.0.0.1:5173/tests/screens.html?page=account%2Ffriends&tab=sent&lang=en) 和 [双语布局检查](http://127.0.0.1:5173/tests/matrix.html)。
