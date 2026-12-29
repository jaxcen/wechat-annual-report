<div align="center">

# 微信年度报告 · WeChat Annual Report

**面向 AI Agent（Codex / Claude Code / Antigravity / Cursor）的端到端「微信年度使用报告」开源工程**  
*从 Mac iPhone 镜像只读采集 → 25 张表校验与头像去白边 → 20 页全屏互动 H5 → 离线单文件 HTML5 / MP4 视频导出 → 零知识加密 GitHub Pages 发布*

[![Live Demo](https://img.shields.io/badge/Live_Demo-在线预览_20页互动报告-07c160?style=for-the-badge)](https://jaxcen.github.io/wechat-annual-report/)
[![Agent Ready](https://img.shields.io/badge/AI_Agent-Codex_%7C_Claude_Code-111827?style=for-the-badge)](./AGENTS.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge)](./LICENSE)

<br/>

![微信年度报告 5 屏核心效果预览](./assets/preview/hero-banner.jpg)

</div>

---

## ✨ 在线体验（Live Demo）

👉 **[点击打开 20 页互动演示版（建议手机 Safari 或桌面浏览）](https://jaxcen.github.io/wechat-annual-report/)**

> 公开演示版使用自然脱敏的虚拟示例数据与开源图库头像（与真实生成流程共享 100% 相同的 20 页前端引擎与交互体验），可在右上角随时切换「隐私脱敏 / 背景音乐 / 20 页目录」。

---

## 🤖 一句话交给 Codex / Claude Code 自动执行

本仓库已内置 **`AGENTS.md`**、**`CLAUDE.md`**、**`SKILL.md`**、模块化采集任务卡（`prompts/`）与全套零依赖自动化脚本（`scripts/`）。直接把本仓库地址发给 **Codex / Claude Code / Antigravity / Cursor** 即可驱动全流程：

```text
请阅读 https://github.com/jaxcen/wechat-annual-report 中的 AGENTS.md 和 docs/collection.md，
帮我完成个人 2026 微信年度使用报告的制作：
1. 若我尚未采集数据，请按只读规范通过 Mac iPhone 镜像分模块引导我完成采集与校验；
   （若我已有整理好的数据包，直接导入目录：<你的本地数据路径>）
2. 自动清洗头像白边、注入真实数据并生成 20 页互动 H5 报告与离线单文件 HTML5；
3. 使用 AES-256-GCM 加密打包，并帮我自动创建仓库发布到 GitHub Pages（口令由我指定）。
```

---

## 🎨 20 页互动报告全景一览

全屏 9:16 移动端优先设计，内置 **GSAP 丝滑转场**、**Canvas 粒子 / 锦鲤水池 / 消费花海**、**Web Audio 实时环境音轨**、**10 排 50 会话唱片墙**、**4 款终章幻彩海报保存**，以及完整的 **iPhone Safari & 添加到主屏幕（PWA）沉浸式全屏适配**：

![20 页互动报告全景图](./assets/preview/gallery-20.jpg)

| 章节 | 亮点交互与视觉表现 |
|---|---|
| **01–04 封面与总览** | 明快薄荷绿渐变封面、诗意三幕水波开场、斜向头像丝带总览、Top 50 圆形轨道星群 |
| **05–08 日历与四季** | 363 天发光年历（支持按全部/助手/家人群/消费实时筛选）、春夏秋冬四季切换、比例色块、微信天气水滴 |
| **09–12 深度记忆** | 文件传输助手 21 周节律、家人群年度片段卡片滑动、Top 50 头像底色矩阵、晶体棱镜年度关键词 |
| **13–16 时空与消费** | 雪坡 12 个月记忆轨迹、91 笔消费时间戳花海、锦鲤互动水池（轻点水面触发水花）、3D 幻彩月度支出碟片 |
| **17–20 人物与终章** | 10 排 × 50 张黑胶唱片墙（点击预览容量）、明快彩虹竖柱 Top 10、四象限微信人格、4 主题幻彩光栅海报（一键存 PNG） |

---

## 🧭 完整工程链路（前后打通）

本项目由**前半程「只读数据采集与工程规范」**与**后半程「互动报告渲染与加密发布」**两部分无缝衔接：

### 第一部分：只读数据采集与口径工程（`docs/collection.md` & `prompts/`）

- **零逆向、零越狱、零改写**：仅通过 macOS 的 **iPhone 镜像**读取微信界面公开可见的存储排行、文件传输助手日历/文件/链接、收藏、本人朋友圈、获准群聊与支付账单。
- **严格安全护栏**：强制跳过未读和未授权会话；遇 Face ID / 支付密码立刻交还本人；支持断点续采（`prompts/08_resume_checkpoint.md`）。
- **严谨三层数据契约**：`raw` 原始层 → `normalized` 明细层（25 张标准表）→ `report` 指标层；缺测记为 `null` 而非补 `0`，明确区分观察窗与全年口径。
- **开箱即用校验器**：`scripts/calendar_bridge.py`（纯 Python 标准库）可直接消费 JSONL 采集记录或 `01_全部结构化数据.json`。

### 第二部分：页面生成、离线打包、视频导出与加密发布（`web/` & `scripts/`）

| 脚本 | 作用 | 依赖 |
|---|---|---|
| [`scripts/calendar_bridge.py`](./scripts/calendar_bridge.py) | 将日历 JSONL 或主 JSON 转为标准化统计指标并做冲突校验 | Python 3.9+ 标准库 |
| [`scripts/build_from_archive.py`](./scripts/build_from_archive.py) | 读取 `01_全部结构化数据.json`（25 张表）生成 `web/js/raw.js` 与 AI 摘要 | Python 3.9+ 标准库 |
| [`scripts/clean_avatars.py`](./scripts/clean_avatars.py) | 自动裁掉微信 67×67 截图烤死的白色圆角边，锐化为 `128×128` 清晰方图 | `pillow` |
| [`scripts/subset_fonts.py`](./scripts/subset_fonts.py) | 扫描页面实际用到的汉字，将书法/衬线 TTF 裁剪为极小 WOFF2 字体 | `fonttools` + `brotli` |
| [`scripts/bundle_single_html.py`](./scripts/bundle_single_html.py) | 将 HTML/CSS/WOFF2/50 张头像/JS 全部内联为**单文件离线 HTML5**（~2 MB） | Python 3.9+ 标准库 |
| [`scripts/encrypt_deploy.mjs`](./scripts/encrypt_deploy.mjs) | 使用 **PBKDF2 (310,000次) + AES-256-GCM** 加密单文件报告并生成原生 DOM 挂载解锁页（完美兼容 iOS PWA 全屏） | Node.js 18+（零 npm 依赖） |
| [`scripts/export_video/export.sh`](./scripts/export_video/export.sh) | macOS 原生导出 **864×1836 · 30fps · 带环境 BGM** 的高清竖屏 MP4（无需 ffmpeg） | Chrome + Node 22 + numpy + Swift |

---

## 🚀 快速上手（本地手工 / 脚本运行）

### 1. 试跑日历校验器（零外部依赖）

```bash
python3 scripts/calendar_bridge.py --marks examples/sample_calendar.jsonl
```

### 2. 本地预览 20 页 Demo

```bash
python3 -m http.server 8765 --directory web
# 浏览器打开 http://127.0.0.1:8765/
```

### 3. 用你自己的数据包构建、加密并部署到个人 GitHub Pages

```bash
# 1) 在被 .gitignore 忽略的 private/ 目录创建隔离副本
mkdir -p private/my-report
cp -R web private/my-report/web

# 2) 导入 01_全部结构化数据.json 并自动清洗 03_会话头像/ 白边
python3 scripts/build_from_archive.py \
  --archive "/path/to/your-private-wechat-data" \
  --web private/my-report/web \
  --year 2026 \
  --clean-avatars \
  --summary-out private/my-report/summary.json

# 3) （按 summary.json 更新 private/my-report/web/js/data.js 和 scenes.js）

# 4) 打包为单文件离线 HTML5
python3 scripts/bundle_single_html.py \
  --web private/my-report/web \
  --out private/my-report/2026微信年度使用报告_单文件版.html

# 5) AES-256-GCM 端到端加密生成 GitHub Pages 部署目录
node scripts/encrypt_deploy.mjs \
  --input private/my-report/2026微信年度使用报告_单文件版.html \
  --out private/my-report/gh-pages-deploy \
  --passcode "替换为你的强口令" \
  --year 2026

# 6) 发布到你自己的 GitHub Pages（需已登录 gh CLI）
cd private/my-report/gh-pages-deploy
git init -b main && git add -A && git commit -m "Deploy encrypted WeChat 2026 report"
gh repo create wechat-2026 --public --source=. --remote=origin --push
gh api -X POST "repos/$(gh api user -q .login)/wechat-2026/pages" \
  -f 'source[branch]=main' -f 'source[path]=/'
```

### 4. 可选：macOS 导出带背景音乐的竖屏高清 MP4 视频

```bash
bash scripts/export_video/export.sh private/my-report/web private/my-report/2026微信年度使用报告.mp4
```

---

## 📁 目录结构

```text
wechat-annual-report/
├── README.md                     # 项目总览与使用指南
├── AGENTS.md                     # AI Agent（Codex / Antigravity / Cursor）全自动执行手册
├── CLAUDE.md                     # Claude Code 快速执行入口
├── SKILL.md                      # 标准化 Agent Skill 定义
├── docs/
│   ├── collection.md             # 微信年度数据只读采集与工程化指南（完整 10 节）
│   └── architecture.md           # 前端 20 页架构、零知识加密格式与 iOS 全屏适配说明
├── prompts/                      # 9 张可逐轮调用的模块化只读采集短指令卡
│   ├── 00_common_rules.md
│   ├── 01_assistant_calendar.md
│   ├── ...
│   └── 08_resume_checkpoint.md
├── scripts/                      # 数据校验、头像去白边、字体裁剪、离线打包、加密部署、视频导出
│   ├── calendar_bridge.py
│   ├── build_from_archive.py
│   ├── clean_avatars.py
│   ├── subset_fonts.py
│   ├── bundle_single_html.py
│   ├── encrypt_deploy.mjs
│   └── export_video/
├── examples/                     # 虚构测试样例与配置模板
├── assets/preview/               # 演示版预览图（hero-banner.jpg / gallery-20.jpg）
└── web/                          # 20 页互动 H5 模板与公开演示版（可直接托管到 GitHub Pages）
```

---

## 🔐 隐私与安全声明

- **本地离线优先**：全部统计计算、头像裁切、HTML 打包、AES-256-GCM 加密与浏览器解密均在用户本地设备完成，不连接任何第三方服务器。
- **公开仓库零私人数据**：`.gitignore` 已默认排除 `private/`、`01_全部结构化数据.json`、`03_会话头像/`、`*.enc`、`*.mp4` 等路径。向个人 GitHub Pages 发布前请务必使用 `scripts/encrypt_deploy.mjs` 加密。
- **手机端最佳体验**：在 iPhone Safari 打开已发布的加密页面并解锁后，点击底部「分享 → 添加到主屏幕」，即可作为全屏独立应用沉浸式流畅翻阅。

---

## 📄 License

本项目基于 [MIT License](./LICENSE) 开源。
