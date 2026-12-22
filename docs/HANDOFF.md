# HANDOFF — 跨 AI 客户端任务交接文档

> **用途**：供不同 AI 客户端（Antigravity / Codex / Claude Code / WorkBuddy / Cursor 等）无缝接力。
> - **新接手的 AI**：先读本文件，再按需读 `项目索引.md` 和 `项目记忆.md`，即可直接接着干活。
> - **交出任务的 AI**：每完成一个阶段或切换客户端前，更新本文件（历史记录可归档至 `data/handoff-archive/`）。

---

## 1. 交接元信息
- **更新时间**：2026-12-22
- **交出方**：Antigravity
- **当前阶段**：M3 已完成（Cloudflare Pages 公网部署成功并实测 `200 OK`：`https://nfc-magic.pages.dev/?card=red`）

---

## 2. 当前总目标
完成自制 **B2-R3 星空魔法阵无源发光 NFC 卡片（NT3H2111）** 的「碰卡自动打开公网网页播放音频」全链路落地，使卡主与朋友在任意网络下碰卡均可亮灯并打开网页播放音频。

---

## 3. 已完成事项与改动文件
- **项目地基（M0）**：13 个独立地基文件初始化完成。
- **星空魔法阵网页与音频引擎（M1）**：`web/index.html`、`web/css/style.css`、`web/js/cards-config.js`、`web/js/audio-engine.js`、`web/js/app.js`、`tests/verify_web.py`。
- **实卡本地联调（M2）**：
  - 用户已放入 `web/assets/audio/tokyo-hot.mp3`（5.64 MB，`ID3v2.3` 标准 MP3）。
  - 修复 `scripts/start-local-server.ps1` 误选 Clash/Meta TUN 虚拟网卡 `198.18.0.1` 的问题，正确识别 WLAN IP。
  - 用户实卡通过 TagWriter 写入链接并成功在本人安卓手机上刷卡打开网页。
- **公网部署（M3）**：
  - GitHub 仓库 `https://github.com/12312145/nfc`（`main` 分支）推送成功（commit `82d4dec`）。
  - 因 GitHub 账号存在账单预授权失败锁（`BUG-001`），改用 **Cloudflare Pages** 绑定该仓库并发布 `web/` 目录，已成功上线：
    - 永久公网地址：`https://nfc-magic.pages.dev/?card=red`（支持 `red|yellow|orange|green|purple`）
    - 后续只要更新 `web/` 并 `git push`，Cloudflare Pages 会自动重新构建发布。

---

## 4. 已验证证据
- `python .\tests\verify_web.py` → 退出码 `0`，检测到 `tokyo-hot.mp3`（5,915,740 bytes），7 个本地 HTTP 端点全部 `200 OK`。
- 本地局域网实测 `http://10.14.170.239:8080/assets/audio/tokyo-hot.mp3` → `200 OK`（`audio/mpeg`）。
- `git push -u origin main` → 推送成功至 `https://github.com/12312145/nfc.git`。

---

## 5. 已踩的坑与注意事项
- **局域网地址无法给朋友跨网络访问**：此前写入的是 `http://10.14.170.239:8080/...`，仅同 Wi-Fi 设备可访问；改写为公网 `https://12312145.github.io/nfc/?card=red` 后即可彻底解决。
- **Clash/Meta 虚拟网卡干扰**：`scripts/start-local-server.ps1` 已过滤 `198.18.0.0/15` 及 `Meta|Clash|Mihomo|TUN` 网卡。
- **TagWriter 写卡要点**：公网链接的 URI 类型选 `https://`，输入框填 `12312145.github.io/nfc/?card=red`，不要勾选只读锁定以便后续反复改写。

---

## 6. 下一步精确行动清单
1. 用户用 TagWriter 将新公网链接 `https://12312145.github.io/nfc/?card=red` 覆盖写入卡片，并让朋友用手机（4G/5G/任意网络）碰卡验证。
2. 如后续焊接其余 4 张不同颜色 LED 卡片或想给每张卡换不同音频/文案，直接修改 `web/js/cards-config.js` 并 `git push`，GitHub Actions 会自动重新部署。
