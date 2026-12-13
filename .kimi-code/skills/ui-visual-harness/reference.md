# UI 视觉验收参考

## 环境定位

```bash
# Android SDK
echo "${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}"

# adb
"${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}/platform-tools/adb.exe" devices

# 模拟器列表
"${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}/emulator/emulator.exe" -list-avds
```

## 启动与连接

```bash
# 启动 AVD
"${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}/emulator/emulator.exe" \
  -avd Medium_Phone -no-snapshot-load &

# 等待开机完成
ADB="${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}/platform-tools/adb.exe"
"$ADB" wait-for-device
until [ "$("$ADB" shell getprop sys.boot_completed | tr -d '\r')" = "1" ]; do
  sleep 2
done

# Metro 端口反向
"$ADB" reverse tcp:8081 tcp:8081
```

## 打开指定页面

```bash
# 开发版（app.json 的 scheme 是 bookkeeping）
"$ADB" shell am start -a android.intent.action.VIEW \
  -d "bookkeeping://design-system"

# Expo Go
"$ADB" shell am start -a android.intent.action.VIEW \
  -d "exp://127.0.0.1:8081/--/design-system"
```

路由：

- 首页：`/`（通常启动即进入）
- 记一笔：`/transaction/new`
- 设计系统：`/design-system`

## 截图

```bash
mkdir -p docs/ui/screenshots
"$ADB" exec-out screencap -p > docs/ui/screenshots/home.png
```

需要清空状态或重装：

```bash
"$ADB" shell pm clear host.exp.exponent   # Expo Go
"$ADB" uninstall com.anonymous.bookkeeping  # 开发版
```

## 常见问题

### adb 找不到

- 确认 `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe` 存在。
- 或在 Git Bash 里设置 `export ANDROID_HOME="/c/Users/<user>/AppData/Local/Android/Sdk"`。

### 模拟器启动后黑屏

- 等 `sys.boot_completed=1` 再操作。
- 关闭快照启动：`-no-snapshot-load`。
- 检查磁盘和内存；必要时换一个 AVD。

### Expo Go 打开后白屏 / 版本不匹配

- 在模拟器里安装与 SDK 54 匹配的 Expo Go。
- 或改用 `npx expo run:android` 构建开发版。
- 清理 Metro 缓存：`npx expo start --clear`。

### 截图是黑屏

- 确认 App 已在前台：`"$ADB" shell dumpsys window | grep mCurrentFocus`。
- 等 2–3 秒再截；启动动画期间截图会黑。
- 解锁模拟器：`"$ADB" shell input keyevent 82`。

### 字体没生效

- 确认 `app/_layout.tsx` 的 `useFonts` 已加载 `ZCOOLKuaiLe_400Regular`。
- 清理缓存后重启：`npx expo start --clear`。
- 设计系统页的标题和金额应明显是手写感字体；如果仍是系统字体，先修字体加载。

### expo export 报 hermesc permission denied

Windows 的临时目录权限问题。把临时目录指到项目内再导出：

```bash
mkdir -p .tmp/hermes
TMPDIR="$PWD/.tmp/hermes" \
TEMP="$(cygpath -w "$PWD/.tmp/hermes")" \
TMP="$(cygpath -w "$PWD/.tmp/hermes")" \
npx expo export --platform android
```

仍失败时加 `--no-bytecode`，它只跳过字节码压缩，不影响 JS bundle 校验。

### 颜色/间距不对

- 先跑 `node scripts/check-ui-rules.mjs`，确认没有绕过 token。
- 再看 `theme/tokens.json` 与 `tailwind.config.js` 是否同步。
- 最后才怀疑 NativeWind 缓存；用 `npx expo start --clear`。

## Expo Web 备选

```bash
npx expo start --web --port 8081
```

注意：根布局会在启动时执行 SQLite 迁移。Web 端 `expo-sqlite` 需要 wasm 与相应 headers；如果迁移失败，页面不会渲染，这种情况下回到模拟器路径。

## Maestro 备选

已安装 Maestro 时：

```bash
maestro test flows/ui.yaml
```

没有安装时不要临时全局安装；adb 截图足够完成本 skill 的验收。
