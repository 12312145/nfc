# NFC 星空魔法阵 · 碰卡自动打开网页播放音频

本项目配合自制的 **B2-R3 星空魔法阵无源发光 NFC 卡片（NXP NT3H2111）** 使用：安卓手机一贴卡片，卡片 LED 感应点亮的同时，手机自动弹出同色系星空魔法阵网页并播放音频。

---

## 目录结构

```text
NFC/
├── AGENTS.md                       # 开工说明（AI 协作规则）
├── 项目索引.md                      # 按任务定位入口文件
├── 项目记忆.md                      # 当前进度、已定规则与决策
├── README.md                       # 本文件：环境、写卡与运行说明
├── .gitignore                      # Git 忽略文件配置
├── web/                            # 纯静态网页（可直接本地跑或部署到公网）
│   ├── index.html                  # 主页面（星空魔法阵 + 音频唤醒）
│   ├── css/style.css               # 五色主题与动画样式
│   ├── js/cards-config.js          # 5 张 LED 卡片配色与音频路径配置
│   ├── js/audio-engine.js          # 自动播放尝试 + 拦截兜底 + 合成测试音效引擎
│   ├── js/app.js                   # 页面交互与星空背景控制器
│   └── assets/audio/               # 音频目录（放入 tokyo-hot.mp3 即可）
├── scripts/
│   └── start-local-server.ps1      # 一键启动局域网 HTTP 服务并打印 5 张卡 URL
├── tests/
│   └── verify_web.py               # 网页完整性与 HTTP 服务端到端自检脚本
├── data/                           # 过程数据层（日志、抓包、handoff 归档）
└── docs/                           # 项目文档（PRD / UI设计 / 模块地图 / 里程碑 / 错误台账 / HANDOFF）
```

---

## 快速上手（3 步跑通）

### 第 1 步：放入音频文件
将你准备好的音频文件命名为 `tokyo-hot.mp3`，放到：
```text
g:\API\NFC\web\assets\audio\tokyo-hot.mp3
```
> 暂时还没放音频文件也能直接测试：网页会自动启用内置的 Web Audio 电子合成测试旋律，放好 MP3 后刷新即生效，无需改代码。

### 第 2 步：启动本地局域网服务（手机同 Wi-Fi 测试）
在项目根目录打开 PowerShell 运行：
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local-server.ps1
```
脚本会自动检测你的电脑局域网 IP，并打印出 5 张卡片对应的完整链接，例如：
```text
红卡: http://192.168.x.x:8080/?card=red
黄卡: http://192.168.x.x:8080/?card=yellow
橙卡: http://192.168.x.x:8080/?card=orange
绿卡: http://192.168.x.x:8080/?card=green
紫卡: http://192.168.x.x:8080/?card=purple
```

### 第 3 步：用安卓 TagWriter 写入 NFC 卡片
1. 打开手机上的 **NXP TagWriter** → 点击 **Write tags（写标签）** → **New dataset（新建数据集）**。
2. 选择 **Link（链接 / URI）** → 填入上面的 URL（建议先用局域网链接或部署后的 HTTPS 公网链接）。
3. 点击 **Save & Write（保存并写入）**，把星空魔法阵卡片贴近手机背部 NFC 感应区，看到 LED 亮起并提示写入成功即可。
4. 退回手机桌面，直接把卡片再次贴近手机背部，浏览器会自动弹出网页并尝试播放音频。
   - **首次访问说明**：如果安卓浏览器触发 Autoplay 防自动出声拦截，网页会显示「轻触魔法阵 · 唤醒声音」，点屏幕任意位置一下立刻播放；同一域名播放几次后，Chrome 通常会记住信任并逐步自动放行。
   - 写入后可用 **TagInfo** 扫描卡片核验 `NDEF` 记录和 `NT3H2111` 芯片状态。

---

## 免费部署到公网（推荐：随时随地、别人手机也能碰）

因为 `web/` 是**纯静态网页（零后端依赖）**，直接把 `web/` 文件夹拖到以下任意免费平台即可获得 HTTPS 短链接：
- **Cloudflare Pages**：登录 Cloudflare → Workers & Pages → Create → Upload assets → 上传 `web` 文件夹，几秒钟拿到 `https://xxx.pages.dev`
- **GitHub Pages / Vercel**：推送仓库后将发布目录指向 `web/`

拿到公网 HTTPS 链接后，把 `https://你的域名/?card=red` 写进 TagWriter，以后出门随便拿谁的手机一碰都能亮灯+开网页+放音乐！

---

## 自动化自检

```powershell
python .\tests\verify_web.py
```
