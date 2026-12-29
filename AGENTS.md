# AGENTS.md — 微信年度报告全自动执行手册（Codex / Antigravity / Cursor / Gemini CLI）

本仓库是一个**面向 AI Agent 的端到端微信年度报告工程框架**。当你收到用户发来的本仓库地址（例如「帮我用这个项目做一份我的 2026 微信年度报告，并发布到 GitHub Pages」）时，严格按照以下 5 个阶段串行执行。

---

## 0. 绝对安全红线（不可违反）

1. **零越权 / 零破坏**：对用户手机或 Mac iPhone 镜像**严格只读**。禁止发消息、点赞、删除聊天、清理存储、修改设置、播放语音/视频、发起支付或打开未知附件。
2. **禁止读取未读会话**：遇到带有未读红点或未授权的会话，立刻跳过，避免触发已读回执或隐私越界。
3. **遇验证即停**：碰到微信支付密码、Face ID、短信验证码或锁屏时，立即停止操作并把控制权交还用户；完成后按 `prompts/08_resume_checkpoint.md` 续采。
4. **隐私物理隔离**：所有用户真实微信数据、头像、单文件 HTML、加密产物必须放在**仓库外的独立私人目录**（或本仓库被 `.gitignore` 忽略的 `private/` 目录中）。**严禁将任何真实私人数据 commit 到公开开源仓库。**
5. **诚实口径**：缺失日期保持 `null`（绝不补 `0`），观察窗外不外推全年，单聊/群聊/支付分类口径按 `docs/collection.md` 第 6 节核对。

---

## Phase 1 · 判断输入起点与环境自检

先询问或检查用户当前处于哪种起点：

- **路径 A（从零通过 Mac iPhone 镜像采集）**：用户尚未导出数据，需要按模块驱动 Mac 上的 iPhone 镜像采集。
  - 详细规范见 `docs/collection.md`（第 1–6 节）。
  - 按需逐张调用 `prompts/00_common_rules.md` + `prompts/01_*.md` 至 `prompts/07_*.md`，**每次只执行一个模块**，将结果存入 `private/<run_id>/raw/`。
- **路径 B（已有整理好的数据包）**：用户已提供包含 `01_全部结构化数据.json` 与 `03_会话头像/` 的目录。
  - 直接跳至 **Phase 2**。

环境依赖检查（均为轻量级本地工具，无 `npm install` 依赖）：
- `python3` (≥ 3.9，标准库即可运行 `calendar_bridge.py`、`build_from_archive.py`、`bundle_single_html.py`)
- `node` (≥ 18，内置 `node:crypto` 运行 `encrypt_deploy.mjs`；Node 22+ 支持视频录制 `record.mjs`)
- 可选：`pillow`（运行 `clean_avatars.py` 裁剪头像白边）、`fonttools` + `brotli`（运行 `subset_fonts.py` 重裁剪中文字体）、`gh` CLI（自动发布 GitHub Pages）

---

## Phase 2 · 数据校验、头像清洗与前端数据注入

1. **创建隔离工作副本**（避免污染模板目录 `web/`）：
   ```bash
   mkdir -p private/my-report
   cp -R web private/my-report/web
   ```
2. **校验文件传输助手日历**（如采用 JSONL 采集或主 JSON）：
   ```bash
   # JSONL 采集结果校验
   python3 scripts/calendar_bridge.py --marks private/<run_id>/raw/calendar.jsonl
   # 或直接从主 JSON 校验
   python3 scripts/calendar_bridge.py --archive "<DATA_DIR>/01_全部结构化数据.json"
   ```
3. **导入 25 张结构化数据表 & 清洗微信头像**（自动去白边并锐化至 `128×128` 圆形适配）：
   ```bash
   python3 scripts/build_from_archive.py \
     --archive "<DATA_DIR>" \
     --web private/my-report/web \
     --year 2026 \
     --clean-avatars \
     --summary-out private/my-report/summary.json
   ```
   若仅需单独清洗头像目录：
   ```bash
   python3 scripts/clean_avatars.py --src "<DATA_DIR>/03_会话头像" --dst private/my-report/web/assets/avatars
   ```

---

## Phase 3 · 定制 20 页文案与中文字体子集化

1. 读取 `private/my-report/summary.json` 及授权的原始数据明细，编辑：
   - `private/my-report/web/js/data.js`：替换 `monthlyPay`、`assistMonths`、`assistWeekdays`、`top10Notes`、`seasons`、`memoryCards`、`summary` 中的真实年度统计与文案。
   - `private/my-report/web/js/scenes.js`：同步核对 20 页场景里的文案、日期节点与统计数字（**保持原有 20 页视觉样式、渐变色、动效和交互结构不变**）。
2. **本地预览核验**：
   ```bash
   python3 -m http.server 8765 --directory private/my-report/web
   ```
   确认 20 页均无控制台报错、50 个圆形头像均无白边、无缺字。
3. **（如文案新增了生僻字）重新子集化字体**：
   下载 Google Fonts 对应 TTF（`LongCang-Regular.ttf`、`ZhiMangXing-Regular.ttf`、`ZCOOLXiaoWei-Regular.ttf`、`Poppins-Bold.ttf`）后运行：
   ```bash
   python3 scripts/subset_fonts.py --src-fonts "<TTF_DIR>" --web private/my-report/web
   ```

---

## Phase 4 · 打包单文件离线 HTML5 与可选 MP4 视频

1. **生成单文件离线 HTML5**（约 1.5–2.2 MB，内嵌 CSS/字体/全部 50 张头像/JS）：
   ```bash
   python3 scripts/bundle_single_html.py \
     --web private/my-report/web \
     --out private/my-report/2026微信年度使用报告_单文件版.html
   ```
2. **（可选，macOS 原生）导出 864×1836 30fps 带 BGM 竖屏 MP4 视频**：
   ```bash
   bash scripts/export_video/export.sh \
     private/my-report/web \
     private/my-report/2026微信年度使用报告.mp4
   ```

---

## Phase 5 · 零知识加密并自动发布到 GitHub Pages（iPhone 全屏兼容）

**永远不要将未加密的个人微信报告直接推送到公开 GitHub Pages 仓库！**

1. **生成 AES-256-GCM 加密发布包**（让用户指定口令，或代为生成高强度随机口令并告知用户）：
   ```bash
   node scripts/encrypt_deploy.mjs \
     --input private/my-report/2026微信年度使用报告_单文件版.html \
     --out private/my-report/gh-pages-deploy \
     --passcode "<USER_PASSCODE>" \
     --year 2026
   ```
   产物仅含 4 个文件：`index.html`（原生 DOM 挂载解锁页）、`payload.enc`（AES-256-GCM 密文）、`manifest.json`（iOS 主屏幕全屏 PWA 配置）、`.nojekyll`。
2. **通过 `gh` CLI 自动创建并发布 GitHub Pages**（先检查 `gh auth status`）：
   ```bash
   cd private/my-report/gh-pages-deploy
   git init -b main
   git add -A
   git commit -m "Deploy encrypted 2026 WeChat Annual Report"
   gh repo create wechat-2026 --public --source=. --remote=origin --push
   gh api -X POST "repos/$(gh api user -q .login)/wechat-2026/pages" \
     -f 'source[branch]=main' -f 'source[path]=/'
   ```
3. **验证线上可访问**（轮询直到返回 `HTTP 200`），然后向用户交付：
   - 在线地址：`https://<username>.github.io/wechat-2026/`
   - 解锁口令：`<USER_PASSCODE>`
   - iPhone 沉浸式查看提示：在 Safari 中打开后点击「分享 → 添加到主屏幕」，即可无地址栏全屏流畅浏览。
