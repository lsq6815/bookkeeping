---
name: ui-visual-harness
description: 对记账 App 做按需视觉验收：启动 Expo 与 Android 模拟器，截取首页、记一笔、设计系统页，并对照 DESIGN.md 检查颜色、字体、间距、溢出与可访问性。修改布局、颜色、字体、间距、圆角或新增页面/组件后使用。
---

# UI 视觉验收 Skill

常态检查由 `npm run ui:check` 完成。这个 skill 只处理“静态检查通过，但需要确认真实渲染”的情况。

## 什么时候用

- 改了布局、颜色、字体、字号、间距、圆角、阴影。
- 新增页面、组件或交互状态。
- 需要给交付物 / PR 附截图。
- 静态检查通过，但不确定真机上的观感。

## 前置条件

- Windows + Git Bash。
- Android SDK 位于 `%LOCALAPPDATA%\Android\Sdk`，或设置了 `ANDROID_HOME`。
- 已有 AVD（本项目默认 `Medium_Phone`）。
- 已安装 Expo Go；没有的话用 `npx expo run:android` 构建开发版。

先确认：

```bash
ADB="${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}/platform-tools/adb.exe"
EMULATOR="${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}/emulator/emulator.exe"

"$ADB" devices
"$EMULATOR" -list-avds
```

## 流程

### 1. 启动模拟器

```bash
"$EMULATOR" -avd Medium_Phone -no-snapshot-load &

"$ADB" wait-for-device
until [ "$("$ADB" shell getprop sys.boot_completed | tr -d '\r')" = "1" ]; do
  sleep 2
done
```

### 2. 启动 Expo

```bash
npx expo start --android --port 8081
```

如果 Expo Go 没装或 SDK 不匹配：

```bash
npx expo run:android
```

确认 Metro 就绪：

```bash
curl -s http://localhost:8081/status
# 期望：packager-status:running
```

必要时给模拟器做端口反向：

```bash
"$ADB" reverse tcp:8081 tcp:8081
```

### 3. 截取三个页面

使用附带脚本（Metro 已启动的前提下）：

```bash
bash .kimi-code/skills/ui-visual-harness/scripts/capture-android.sh "" home
bash .kimi-code/skills/ui-visual-harness/scripts/capture-android.sh "transaction/new" new-transaction
bash .kimi-code/skills/ui-visual-harness/scripts/capture-android.sh "design-system" design-system
```

脚本会优先尝试开发版 scheme `bookkeeping://<route>`，失败后尝试 Expo Go 的 `exp://127.0.0.1:8081/--/<route>`，最后把截图写到 `docs/ui/screenshots/`。

手工截图：

```bash
"$ADB" exec-out screencap -p > docs/ui/screenshots/home.png
```

### 4. 逐张检查

用图片查看工具打开 `docs/ui/screenshots/*.png`，对照 `DESIGN.md` 第 9 节：

- 背景是 `cream.50`，没有灰白或纯黑。
- 标题、汇总金额使用站酷快乐体；正文清楚可读。
- 主按钮、FAB、选中态是 `peach.500`；收入薄荷色、支出莓红色。
- 卡片圆角 18–32，阴影柔和，没有多层重阴影。
- 贴纸、胶带、虚线只做点缀，不遮挡金额。
- 320px 宽度下不横向溢出，长备注不撑破列表项。
- 关键按钮和分类触控区足够大，选中态可见。
- 空状态、加载态、错误态都实际看到过。

### 5. 记录结果

- 通过：截图留在 `docs/ui/screenshots/`，在交付说明里写“视觉验收：通过（截图路径）”。
- 不通过：记录具体页面、元素、偏差（颜色/间距/字号/溢出），修复后重跑 `npm run ui:check` 与截图。
- 环境阻塞：记录命令、退出码、错误原文，明确写“视觉验收未完成”。

## 备选路径

### Expo Web + Playwright

适合只改 Web 可渲染的布局时。先确认 `expo-sqlite` 在 Web 端能跑；根布局的迁移失败时不要硬用这条路。

```bash
npx expo start --web --port 8081
```

然后用 Playwright（系统 Chrome）截图，视口固定 390×844。

### Maestro

已安装 Maestro 时，用 flow 覆盖核心路径并截图：

```bash
maestro test flows/ui.yaml
```

Maestro 未安装时不要为了这个 skill 临时全局安装；改用 adb 截图。

## 硬规则

- 没看到截图，不得声称视觉完成。
- 不得用旧截图、设计稿或组件测试结果代替当前构建的截图。
- 截图前必须确认 Metro 返回 `packager-status:running`。
- 截图后必须逐张检查，不能只看文件名。
- 环境失败要如实记录，不修改检查规则来“通过”。

## 参考

详细命令、常见问题与排查顺序见同目录 `reference.md`。
