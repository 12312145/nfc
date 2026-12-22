"""
NFC 星空魔法阵网页端到端自检脚本：
1. 检查 web/ 下核心文件存在性与基本语法/结构完整性
2. 启动临时本地 HTTP 服务并请求全部静态资源，验证返回 HTTP 200 与正确 Content-Type
3. 验证 5 种卡片颜色配置均存在于 cards-config.js
"""

import http.server
import socketserver
import threading
import urllib.request
import urllib.error
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"

REQUIRED_FILES = [
    "index.html",
    "css/style.css",
    "js/cards-config.js",
    "js/audio-engine.js",
    "js/app.js",
    "assets/audio/README.md",
]

REQUIRED_CARDS = ["red", "yellow", "orange", "green", "purple"]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def log_message(self, format, *args):
        pass


def main() -> int:
    # 1. 文件存在性检查
    for rel in REQUIRED_FILES:
        path = WEB_DIR / rel
        if not path.is_file():
            print(f"[FAIL] 缺少核心文件: {path}")
            return 1
    print(f"[PASS] 核心文件齐全 ({len(REQUIRED_FILES)} 个)")

    # 2. 检查 5 色卡片配置
    config_text = (WEB_DIR / "js/cards-config.js").read_text(encoding="utf-8")
    for card in REQUIRED_CARDS:
        if f'id: "{card}"' not in config_text:
            print(f"[FAIL] cards-config.js 缺少卡片配置: {card}")
            return 1
    print(f"[PASS] 5 色卡片配置完整: {', '.join(REQUIRED_CARDS)}")

    # 3. 检查 index.html 脚本与样式引用
    html_text = (WEB_DIR / "index.html").read_text(encoding="utf-8")
    for asset in ["./css/style.css", "./js/cards-config.js", "./js/audio-engine.js", "./js/app.js"]:
        if asset not in html_text:
            print(f"[FAIL] index.html 未引用资源: {asset}")
            return 1
    print("[PASS] index.html 资源引用完整")

    # 4. 启动临时本地 HTTP 服务并验证全部核心 URL 返回 200
    with socketserver.TCPServer(("127.0.0.1", 0), QuietHandler) as httpd:
        port = httpd.server_address[1]
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()

        try:
            endpoints = [
                ("/", "text/html"),
                ("/?card=red", "text/html"),
                ("/?card=purple", "text/html"),
                ("/css/style.css", "text/css"),
                ("/js/cards-config.js", "javascript"),
                ("/js/audio-engine.js", "javascript"),
                ("/js/app.js", "javascript"),
            ]
            for ep, expected_ct in endpoints:
                url = f"http://127.0.0.1:{port}{ep}"
                with urllib.request.urlopen(url, timeout=5) as resp:
                    status = resp.status
                    ct = resp.headers.get("Content-Type", "")
                    body = resp.read()
                    if status != 200:
                        print(f"[FAIL] {ep} 返回状态码 {status}")
                        return 1
                    if expected_ct not in ct.lower():
                        print(f"[FAIL] {ep} Content-Type 异常: {ct}")
                        return 1
                    if len(body) == 0:
                        print(f"[FAIL] {ep} 返回空内容")
                        return 1
            print(f"[PASS] 本地 HTTP 服务全链路验证通过 ({len(endpoints)} 个端点全部 200 OK)")

            # 5. 检查音频文件状态（非阻塞，提示用户是否已放置）
            audio_path = WEB_DIR / "assets/audio/tokyo-hot.mp3"
            if audio_path.is_file():
                print(f"[INFO] 检测到目标音频文件: {audio_path} ({audio_path.stat().st_size} bytes)")
            else:
                print("[INFO] 尚未放置 web/assets/audio/tokyo-hot.mp3，网页将自动启用内置合成测试音效")
        finally:
            httpd.shutdown()

    print("[ALL PASS] 全部自检项通过！")
    return 0


if __name__ == "__main__":
    sys.exit(main())
