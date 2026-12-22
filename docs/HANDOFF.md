# HANDOFF — 跨 AI 客户端任务交接文档

> **用途**：供不同 AI 客户端（Antigravity / Codex / Claude Code / WorkBuddy / Cursor 等）无缝接力。
> - **新接手的 AI**：先读本文件，再按需读 `项目索引.md` 和 `项目记忆.md`，即可直接接着干活。
> - **交出任务的 AI**：每完成一个阶段或切换客户端前，更新本文件（历史记录可归档至 `data/handoff-archive/`）。

---

## 1. 交接元信息
- **更新时间**：2026-12-22
- **交出方**：Antigravity
- **当前阶段**：M1 已完成 → 进入 M2（放入目标音频、TagWriter 写卡与实卡联调）

---

## 2. 当前总目标
为用户的自制 **B2-R3 星空魔法阵无源发光 NFC 卡片（NT3H2111，5 种颜色 LED）** 打造配套的「碰卡自动打开网页播放音频」纯静态 Web 应用，支持安卓手机通过 TagWriter 写入链接，实现碰卡亮灯 + 打开星空魔法阵网页 + 播放目标音频（默认指向 `web/assets/audio/tokyo-hot.mp3`）。

---

## 3. 已完成事项与改动文件
- **项目地基（M0）**：`AGENTS.md`、`项目索引.md`、`项目记忆.md`、`README.md`、`.gitignore`、`data/`、`docs/` 全部 13 个文件初始化完成。
- **需求与设计（M1）**：
  - `docs/PRD.md`：明确硬件背景、V1.0 功能清单（F01～F05）与验收标准
  - `docs/UI设计.md`：明确 5 色星空魔法阵配色方案与 Autoplay 拦截唤醒交互
- **纯静态网页工程（`web/`）**：
  - `web/index.html`：单屏星空魔法阵 SVG（含呼应实体 PCB 的月牙元素）+ 状态栏 + 播放控制 + 五色切换预览
  - `web/css/style.css`：五色主题 CSS 变量、魔法阵旋转与节奏脉冲动效、`100dvh` 手机竖屏适配
  - `web/js/cards-config.js`：5 色卡片配置与默认音频路径 `./assets/audio/tokyo-hot.mp3`
  - `web/js/audio-engine.js`：MP3 自动播放尝试 + `NotAllowedError` 拦截兜底 + 缺失文件自动降级 Web Audio 合成测试旋律
  - `web/js/app.js`：URL `?card=` 路由、星空 Canvas、同步用户手势单点唤醒与播放控制
  - `web/assets/audio/README.md`：音频放置指引
- **启动脚本与自检（`scripts/`、`tests/`）**：
  - `scripts/start-local-server.ps1`：一键启动局域网 HTTP 服务并自动打印本机局域网 IP 及 5 张卡 TagWriter URL
  - `tests/verify_web.py`：核心文件、5 色配置、资源引用及本地 HTTP 7 端点 200 OK 端到端验证

---

## 4. 已验证证据
- `python .\tests\verify_web.py` → 退出码 `0`（6 个核心文件齐全、5 色配置完整、7 个本地 HTTP 端点全部返回 `200 OK` 且 `Content-Type` 正确）。
- `node --check .\web\js\cards-config.js` / `audio-engine.js` / `app.js` → 退出码 `0`（零语法错误）。
- PowerShell AST 解析 `scripts/start-local-server.ps1` → `PS1_PARSE_ERRORS=0`。

---

## 5. 已踩的坑与注意事项
- **安卓浏览器 Autoplay 策略**：NFC 唤起浏览器首次打开网页无用户手势，有声播放可能被拦截（`NotAllowedError`）。已在 `audio-engine.js` 和 `app.js` 中确保 `play()` 在同步 `pointerdown`/`click` 回调内直接触发，避免异步 `await` 导致手势令牌失效；未放 MP3 时也自动提供内置合成测试音效，方便立刻验证全流程。
- **版权音频处理**：仓库不直接下载/内置商业版权 MP3，由用户自行将 `tokyo-hot.mp3` 放入 `web/assets/audio/` 目录即可零代码生效。

---

## 6. 下一步精确行动清单
1. 引导用户将准备好的 `tokyo-hot.mp3` 放到 `g:\API\NFC\web\assets\audio\tokyo-hot.mp3`。
2. 运行 `scripts/start-local-server.ps1` 进行局域网手机实测，或协助用户将 `web/` 免费部署到 Cloudflare Pages / GitHub Pages 获取公网 HTTPS 链接。
3. 使用安卓 TagWriter 写入链接并用实卡测试，若用户有实卡联调问题或想扩展进阶玩法（如 5 张卡放 5 首不同整活音频、自定义封面文案/图片），继续迭代。
