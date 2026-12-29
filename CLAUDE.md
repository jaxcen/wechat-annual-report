# CLAUDE.md — Claude Code 执行入口

请先完整阅读 [AGENTS.md](./AGENTS.md) 与 [docs/collection.md](./docs/collection.md)。

当用户希望你使用本项目生成自己的「微信年度使用报告」并发布到 GitHub Pages 时，请遵循以下快速路径：

1. **安全与隐私前置**：
   - 采集阶段对 Mac iPhone 镜像严格只读，跳过未读与未授权会话，遇验证立即暂停交还用户。
   - 所有个人数据、头像、单文件 HTML 和加密部署目录一律输出在 `private/`（已加入 `.gitignore`），**绝不写入或提交到公共源码目录 `web/`**。
2. **采集或导入数据**：
   - 无现成数据时：按 `prompts/00_common_rules.md` 与 `prompts/01_*.md`–`prompts/07_*.md` 逐模块只读采集，用 `scripts/calendar_bridge.py` 校验日历标记。
   - 已有 `01_全部结构化数据.json` 与 `03_会话头像/` 时：复制 `web/` 到 `private/my-report/web`，运行 `scripts/build_from_archive.py --archive <DATA_DIR> --web private/my-report/web --clean-avatars --summary-out private/my-report/summary.json`。
3. **定制文案与核验**：
   - 根据 `private/my-report/summary.json` 更新 `private/my-report/web/js/data.js` 与 `scenes.js` 中的统计与文案（保持 20 页视觉样式与交互不变）。
   - 如有新增汉字，运行 `scripts/subset_fonts.py` 重裁剪字体。
4. **打包、加密并发布**：
   - 运行 `scripts/bundle_single_html.py` 生成单文件离线版。
   - 运行 `scripts/encrypt_deploy.mjs` 用 AES-256-GCM 加密打包。
   - 检查 `gh auth status` 后，自动推送独立部署仓库并启用 GitHub Pages，向用户返回在线链接与解锁口令。
   - 若用户要求导出视频（macOS），运行 `bash scripts/export_video/export.sh`。
