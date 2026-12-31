# Doemet H5 开发约定

- 继承项目根目录的开发规范。每次项目更新都要执行 `npm run build` 和 `npm run check:ios`，确认 dist 与 iOS/Doemet/SnowCrystalSymmetry/SnowCrystalSymmetry.png 解包结果逐文件一致。禁止手动修改生成产物。
- 每次完成 H5 任务后，在 Codex 内置浏览器中直接打开或刷新预览，检查实际显示与操作，保留本次修改对应的页面供用户查看。
- 设计基线为 Doemet 的 Figma 定稿。首轮按英文画板实现，其他项目遗留的品牌、固定验证码及用户数据不沿用。
- 本机接口沿用 Service 的 /api/v2/ 契约。应用密钥仅由开发服务器读取，禁止写入 Vue、前端环境变量和生产产物。
