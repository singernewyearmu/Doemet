# Doemet 1.0 (1) · 2026-12-24 模拟器专项

解压后打开 [index.html](index.html)，在“画板对应”中展开 62 个未对照状态。“问题清单”可跳到用例，点证据名可查看原始截图或日志。离线阅读需保留同目录的 evidence 文件夹。外部设计和 Apple 页面按需联网。

[复测工作簿](Doemet-QA.xlsx) 含验收概览、画板对应、问题清单、用例明细和内购核对。问题清单 C 列维护关闭状态。用例明细 C 列保留本次记录，后续结果与证据填入 L、M 列。首次结果与后续复测分开统计。工作簿中的证据名对应 evidence 下的文件。

## 结果判定

- 通用 36 条、Doemet 专项 18 条。11 条不通过，33 条待真机，8 条待材料，2 条不适用。待核验项目均未判定通过。9 条 P0 用例失败，按问题编号合并后有 8 个 P0 问题，包括审核准备和运营处置缺口。
- G-04 及 G-26 不适用，产品没有游客模式和真人认证徽章。密码登录按当前产品要求执行，验证码为旧分支。
- S- 为模拟器原图。默认设备为 iPhone 15 Pro、iOS 17.5、英语、已登录。带 AR 或 ar 的文件为阿拉伯语。SE 为 iPhone SE 第三代未登录状态。17-Clean 为 iOS 17.5 空钥匙串新装 Release。S-Inbox-First、S-LiveList 为首轮切页未完成的首页截图，S-Compose、S-Live 包含加载帧。
- W- 为浏览器隔离页面，L- 为运行记录的截图。日志为与本次问题有关的摘录。L-sla 和 report-age.log 均为查询时间点的快照。readout.html 仅用于在本地 HTTP 服务下生成日志截图，离线直接用主报告预览。
- 仅内部使用。截图包含产品界面和原有账号数据，外发前需按接收范围脱敏。本包不含正式账号密码、后台凭证或签名材料。

## 本机复测

在项目根目录、已有项目依赖与 Node.js 24 环境执行。按项目现有脚本，生产构建会重新生成 H5/dist 并同步 iOS/Doemet/Web。

```sh
(cd H5 && npm test && npm run build)
(cd Service && npm test && node --test tests/production.mjs)
bash docs/QA/2026-12-24/replay/check-service.sh
```

[补充接口脚本](replay/check-service.sh) 使用现有 Service/tests/doemet.mjs 的临时库工具，仅接受本机地址及随机 check_ 库。脚本输出各步骤的响应、工单、金额和状态供对照，退出码不能代替业务结果。220 钻消费前余额仅在隔离库中构造。项目结构或测试工具变化后先核对临时库初始化和回收逻辑。运行 H5 的 npm run dev 后访问 /tests/matrix.html 复测四组宽度与英阿语言。

## iOS 复测

1. 在项目临时副本中保留 H5 和 iOS 的相对路径，仅将副本的 iOS/DoemetUITests/EntryTests.swift 换成 [截图测试文件](replay/EntryTests.swift)。不修改正式应用、签名或团队。Xcode 26.6 选择 Doemet-UI 方案，禁用并行执行以保留登录状态，保留 XCTest 截图附件。
2. 对首次安装单独使用未注入凭据的新模拟器。测试构建配置选择 Release，单跑 testQACleanLaunch。检查继续、重试、最终页面和正式服务健康状态。不要通过清空用户设备来准备测试。
3. 其他页面使用原有凭据的 Debug 模拟器。未登录 SE 运行 testEmailKeyboard。已登录 393 设备运行收藏、信纸、Live、广场、testQAReview、testQASettings、testQALiveList 和 testQALiveReady。打开模拟器软键盘。收藏空态使用无收藏账号，避免更改既有收藏。testQALiveReady 为等待首页就绪后的对照组。另在 Doemet 方案执行 BridgeTests。
4. 以测试断言及实际截图共同判断。比如邮箱键盘断言成功仍会保留 Apple 登录不可用的证据。模拟器未覆盖真机权限、正式安装、沙盒购买或完整双账号通信。

## 下一轮验收所需材料

同版本已签名安装包、两台真机的同语言同状态截图、可互测账号、独立可销户账号、受限举报演示及处理记录、最终商店描述与截图、隐私和支持链接、分级问卷、审核备注、App Store Connect 七档商品导出和付费协议状态。凭证通过受控渠道提供，测试表只记录账号代号。

