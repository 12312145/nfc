# 音频文件目录

将你准备好的 MP3 音频文件放到本目录，并命名为：

```text
tokyo-hot.mp3
```

完整路径即：

```text
g:\API\NFC\web\assets\audio\tokyo-hot.mp3
```

## 说明
- 放好文件后无需修改任何代码，直接刷新网页或用手机碰 NFC 卡即可播放。
- 如果你想让 5 张不同颜色的卡片播放 5 首不同的音频，可以在 `web/js/cards-config.js` 中把对应颜色的 `audioSrc` 改为各自的音频文件名即可（例如 `./assets/audio/red.mp3`）。
- 还没放文件时，网页会自动启用内置的 Web Audio 电子合成测试旋律，方便先跑通「碰卡 → 开网页 → 播音频」全流程。
