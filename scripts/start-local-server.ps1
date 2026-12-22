param(
    [int]$Port = 8080
)

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$WebDir = Join-Path $ProjectRoot "web"
$AudioFile = Join-Path $WebDir "assets\audio\tokyo-hot.mp3"

if (-not (Test-Path -LiteralPath $WebDir)) {
    Write-Error "未找到网页目录: $WebDir"
    exit 1
}

# 获取真实局域网 IPv4 地址（排除回环、链路本地、虚拟机及 Clash/Meta TUN 虚拟网卡 198.18.0.0/15）
$LanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object {
        $_.IPAddress -notlike "127.*" -and
        $_.IPAddress -notlike "169.254.*" -and
        $_.IPAddress -notlike "198.18.*" -and
        $_.IPAddress -notlike "198.19.*" -and
        $_.InterfaceAlias -notmatch "Loopback|vEthernet|WSL|VMware|VirtualBox|Tailscale|Meta|Clash|Mihomo|TUN|WireGuard|ZeroTier"
    } |
    Sort-Object @{ Expression = { if ($_.InterfaceAlias -match "WLAN|Wi-Fi|以太网|Ethernet") { 0 } else { 1 } } } |
    Select-Object -ExpandProperty IPAddress -Unique

if (-not $LanIps) {
    $LanIps = @("127.0.0.1")
}

$PrimaryIp = $LanIps | Select-Object -First 1

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  NFC 星空魔法阵 · 本地局域网测试服务" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "网页目录: $WebDir"
Write-Host "监听端口: $Port"

if (Test-Path -LiteralPath $AudioFile) {
    Write-Host "音频状态: [已就绪] 检测到 tokyo-hot.mp3" -ForegroundColor Green
} else {
    Write-Host "音频状态: [未放置] 未找到 web\assets\audio\tokyo-hot.mp3（将使用内置合成测试音效）" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "电脑本机预览:" -ForegroundColor White
Write-Host "  http://127.0.0.1:$Port/?card=red" -ForegroundColor Gray
Write-Host ""
Write-Host "安卓手机（同 Wi-Fi 下写入 TagWriter 的链接）:" -ForegroundColor White
Write-Host "  红卡: http://${PrimaryIp}:$Port/?card=red" -ForegroundColor Red
Write-Host "  黄卡: http://${PrimaryIp}:$Port/?card=yellow" -ForegroundColor Yellow
Write-Host "  橙卡: http://${PrimaryIp}:$Port/?card=orange" -ForegroundColor DarkYellow
Write-Host "  绿卡: http://${PrimaryIp}:$Port/?card=green" -ForegroundColor Green
Write-Host "  紫卡: http://${PrimaryIp}:$Port/?card=purple" -ForegroundColor Magenta
Write-Host ""
Write-Host "提示: 若手机连不上，请检查 Windows 防火墙是否放行端口 $Port，并确认手机与电脑在同一 Wi-Fi。" -ForegroundColor DarkGray
Write-Host "按 Ctrl+C 停止服务。" -ForegroundColor DarkGray
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$PythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $PythonCmd) {
    $PythonCmd = Get-Command py -ErrorAction SilentlyContinue
}

if ($PythonCmd) {
    & $PythonCmd.Source -m http.server $Port --bind 0.0.0.0 --directory $WebDir
} else {
    Write-Error "未检测到 Python，请安装 Python 3 或使用 VS Code Live Server / Node http-server 启动 $WebDir 目录。"
    exit 1
}
