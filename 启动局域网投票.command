#!/bin/zsh
set -eu
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])<20?1:0)'; then
  echo '需要 Node.js 20 或更高版本。也可以直接双击 graph-theory-3d-ppt.html 离线演示。'
  exit 1
fi
echo '请让电脑和手机连到同一个可信网络。进入第 2 页自动开投，下一次按 → 结束并揭晓。'
echo '演示期间请保持窗口开启。按 Control + C 停止，房间和票数随即清空。'
wifi=$(/usr/sbin/networksetup -listallhardwareports | awk '/Hardware Port: (Wi-Fi|AirPort)/ {getline; print $2; exit}')
addr=$(/usr/sbin/ipconfig getifaddr "${wifi:-en0}" 2>/dev/null || true)
if [[ -n "$addr" ]]; then
  HOST="$addr" node quiz-system/server.mjs --open
else
  echo '未找到无线网络地址。服务将监听所有网卡，请手动打开与学生手机同网段的候选地址。'
  HOST=0.0.0.0 node quiz-system/server.mjs
fi
