# 工程架构与关键技术说明

## 1. 端到端数据与渲染管线

```mermaid
flowchart LR
  A["Mac iPhone 镜像<br/>只读采集 (prompts/)"] --> B["raw 原始层<br/>JSONL / 文本 / 头像裁片"]
  B --> C["normalized 明细层<br/>calendar_bridge.py / 25张表"]
  C --> D["build_from_archive.py<br/>+ clean_avatars.py"]
  D --> E["20页互动 H5 (web/)<br/>GSAP + Canvas + WebAudio"]
  E --> F["bundle_single_html.py<br/>单文件离线 HTML5"]
  E --> G["export_video/export.sh<br/>864×1836 30fps MP4"]
  F --> H["encrypt_deploy.mjs<br/>AES-256-GCM + GitHub Pages"]
```

## 2. 前端 20 页场景架构（`web/`）

| 文件 | 职责 |
|---|---|
| `web/index.html` | 移动端 9:16 沉浸式舞台、顶部轻量 HUD（`微信 2026 年度时刻`、隐私脱敏开关、BGM 开关、目录抽屉）与 iOS PWA meta 标签 |
| `web/css/style.css` | 20 套全屏渐变色视觉体系、圆形去白边头像框 `.wx-av`、10 排唱片墙、雪坡时间轴、幻彩光栅终章海报、iOS Safari/Standalone 安全区适配 |
| `web/js/raw.js` | 底层结构化数据（363 天按日位掩码 `assist/family/familyCal/pay/fav/moment`、Top 50 会话、逐笔消费时间戳列表） |
| `web/js/data.js` | 派生指标与编辑文案层（月度账单、四季故事、家人群片段、日历网格对象、`REPORT.summary`） |
| `web/js/scenes.js` | 20 个独立场景的 HTML 模板、交互绑定与 GSAP 入场动画 |
| `web/js/fx.js` | 全屏高分 Canvas 特效（水波纹、四季粒子、花朵散点、锦鲤动态水池、SVG 飞鸟） |
| `web/js/audio.js` | 纯 Web Audio API 合成的治愈系环境音轨与翻页/交互轻音效（零外部音频文件） |
| `web/js/engine.js` | 场景切换器、触摸/滚轮/键盘翻页、隐私脱敏切换、顶部背景色动态同步、iOS Standalone PWA 自适应 |

## 3. 头像去白边与锐化处理（`scripts/clean_avatars.py`）

通过 Mac iPhone 镜像从微信存储空间列表截取的会话头像通常为 `67×67px`，且四周带有微信原生圆角烤死（baked-in）的白色边角。直接放大或套圆框会出现锯齿白边和模糊感。

`clean_avatars.py` 采用三步处理：
1. 向内裁切 `6px`（`(6, 6, w-6, h-6)`）彻底去除原生圆角白边；
2. Lanczos 重采样至 `128×128px` 并施加轻度 `UnsharpMask(radius=1.1, percent=115, threshold=2)`；
3. 在前端以紧凑尺寸（`24px–68px`）套入统一白色/深色圆环 `.wx-av`，视觉清晰锐利且零白边。

## 4. 零知识端到端加密（`scripts/encrypt_deploy.mjs`）

GitHub Free 账号的 GitHub Pages 要求仓库公开。为了在不泄露个人隐私的前提下免费托管个人报告，`encrypt_deploy.mjs` 将单文件 HTML 打包为如下二进制格式 `payload.enc`：

```text
[4B Magic "WX26"] [4B PBKDF2 Iterations (310000, BE)] [16B Random Salt] [12B Random IV] [AES-256-GCM Ciphertext + 16B AuthTag]
```

- 密钥派生：`PBKDF2-HMAC-SHA256`（310,000 次迭代，256-bit AES-GCM 密钥）；
- 解密与挂载：浏览器在本地内存通过 `crypto.subtle` 解密出 `{ title, css, bodyHtml, js }` JSON 后，**直接原地操作当前文档的 `<head>` 和 `<body>`** 挂载报告，避免使用 `document.write()` 破坏 iOS Safari 的 `viewport-fit=cover` 沉浸式视口。

## 5. iOS Safari 与「添加到主屏幕」全屏适配要点

在真机 iPhone 上经历了多轮实测修复的 4 个关键坑点，已全部固化在 `web/css/style.css`、`web/js/engine.js` 和 `scripts/encrypt_deploy.mjs` 中：

1. **禁止写死 `<meta name="theme-color">`** —— 否则 Safari 会在底部渐变页下强行涂满单一纯色条；移除后 Safari 会自动分别采样页面顶部与底部边缘色彩。
2. **安全区 CSS 规则置于文件末尾** —— `--sat: env(safe-area-inset-top)` 与 `--sab: env(safe-area-inset-bottom)` 规则写在 `style.css` 最底部，避免被组件默认 `padding` 覆盖导致顶部 HUD 与状态栏（时间/信号/电池）重叠。
3. **Standalone PWA 底部留白彻底修复** —— 在 `apple-mobile-web-app-status-bar-style="black-translucent"` + `viewport-fit=cover` 下，iOS WebKit 的 `height: -webkit-fill-available` 会在底部留出约 59px 缝隙；通过 `@media (display-mode: standalone)` + `html.ios-standalone` 强制 `height: 100vh !important; min-height: 100lvh !important; bottom: auto !important;`，配合 `manifest.json` 彻底消除底部色块。
4. **背景同步避免使用 `getComputedStyle().background` 简写** —— Safari 对渐变元素的简写属性常返回空串，`engine.js` 改为分别读取并同步 `backgroundImage` 与 `backgroundColor`，并固定 `background-size: 100% 100%; background-repeat: no-repeat`。
