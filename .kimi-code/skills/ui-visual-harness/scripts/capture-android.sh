#!/usr/bin/env bash
set -euo pipefail

ROUTE="${1:-}"
NAME="${2:-screen}"
ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel 2>/dev/null || true)"
if [ -z "$ROOT" ]; then
  ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
fi

SDK="${ANDROID_HOME:-${LOCALAPPDATA:-$HOME}/Android/Sdk}"
if command -v cygpath >/dev/null 2>&1; then
  SDK="$(cygpath -u "$SDK")"
fi
ADB="$SDK/platform-tools/adb.exe"

if [ ! -x "$ADB" ]; then
  echo "找不到 adb：$ADB" >&2
  echo "请设置 ANDROID_HOME，或确认 Android SDK 安装在 %LOCALAPPDATA%\\Android\\Sdk" >&2
  exit 1
fi

if [ "$("$ADB" get-state 2>/dev/null || true)" != "device" ]; then
  echo "没有已连接的设备/模拟器，请先启动 AVD。" >&2
  exit 1
fi

mkdir -p "$ROOT/docs/ui/screenshots"

if [ -n "$ROUTE" ]; then
  if ! "$ADB" shell am start -a android.intent.action.VIEW \
    -d "bookkeeping://$ROUTE" >/dev/null 2>&1; then
    "$ADB" shell am start -a android.intent.action.VIEW \
      -d "exp://127.0.0.1:8081/--/$ROUTE" >/dev/null 2>&1 || true
  fi
  sleep 2
fi

OUT="$ROOT/docs/ui/screenshots/$NAME.png"
"$ADB" exec-out screencap -p > "$OUT"

echo "已保存：$OUT"
