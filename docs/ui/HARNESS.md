# UI Harness 使用说明

这套 Harness 的目标：让 UI 改动在提交前就有确定的检查，而不是靠“看起来还行”。常态检查全部在本机跑完；模拟器、真机、Playwright 这类重验证按需调用项目 skill。

## 1. 目录

```text
DESIGN.md                          # UI 唯一事实来源（色板、字号、组件、验收清单）
theme/tokens.json                  # 颜色/圆角/字号/间距 token
tailwind.config.js                 # 读取 tokens，生成 NativeWind class
lib/theme.ts                       # token 的类型化出口、阴影、分类色
components/ui/                     # 基础组件（AppText/Button/Card/Input/...）
components/ui/__tests__/           # 基础组件与业务展示组件测试
app/design-system.tsx              # 设计系统预览页（手工验收入口）
scripts/check-ui-rules.mjs         # 静态规则扫描
docs/ui/HARNESS.md                 # 本文件
docs/ui/screenshots/              # 按需视觉验收截图
.kimi-code/skills/ui-visual-harness/  # 按需视觉验收 skill
```

## 2. 三层 Harness

### 规范层

- `DESIGN.md`：视觉主张、token 表、组件规则、Do/Don't、可访问性、验收清单。
- `AGENTS.md` 的「UI/UX Harness」章节：约束 agent 的行为。
- 改 UI 前先读 `DESIGN.md`；规则变更必须同步文档。

### 组件层

- 所有颜色、字号、圆角、间距来自 `theme/tokens.json`。
- 页面只组合 `components/ui`，不直接写样式细节。
- `app/design-system.tsx` 是组件的“展柜”：新组件、新状态先在这里出现。

### 验证层

- `scripts/check-ui-rules.mjs`：禁止灰色系、任意 hex、页面直接使用 RN `Text`/`TextInput`，并检查设计系统页是否覆盖必需区块。
- Jest：组件渲染、可访问状态、点击/长按回调。
- `npm run ui:check`：一条命令串起规则扫描、ESLint、TypeScript、Jest。

## 3. 常用命令

```bash
# 常态检查（提交前必跑）
npm run ui:check

# 只跑规则扫描
node scripts/check-ui-rules.mjs

# 只跑组件测试
npx jest components/ui/__tests__ --runInBand

# 启动 App 人工查看
npx expo start
npx expo start --android

# 打包验证（不生成原生工程）
npx expo export --platform android
```

## 4. 新增一个组件

1. 在 `components/ui/` 新建组件，只使用 token class 与 `lib/theme`。
2. 从 `components/ui/index.ts` 导出。
3. 在 `app/design-system.tsx` 增加一个区块，展示默认、选中、禁用、加载等状态。
4. 在 `components/ui/__tests__/ui.test.tsx` 增加渲染与可访问性断言。
5. 在 `DESIGN.md` 的组件表补一行。
6. 跑 `npm run ui:check`。

## 5. 新增或修改 token

1. 改 `theme/tokens.json`。
2. 如果新增了 Tailwind 类别（颜色、字号、圆角、间距），确认 `tailwind.config.js` 已映射。
3. 如果 JS/RN 侧需要取值（阴影、占位符、分类色），在 `lib/theme.ts` 增加出口。
4. 更新 `DESIGN.md` 的 token 表。
5. 跑 `npm run ui:check`，并在设计系统页确认观感。

## 6. 视觉验收（按需）

以下情况调用 `.kimi-code/skills/ui-visual-harness`：

- 改了布局、颜色、字体、间距、圆角或阴影；
- 新增页面或新组件；
- 需要给 PR / 交付物附截图；
- 静态检查通过但不确定真机观感。

skill 会启动 Expo / 模拟器，截取首页、记一笔、设计系统页，并对照 `DESIGN.md` 的验收清单检查。没有截图不得声称视觉完成。

## 7. 设计系统页

路由：`/design-system`，首页右上角「设计系统」贴纸可直接进入。

必须覆盖的区块由 `scripts/check-ui-rules.mjs` 检查：

`色板`、`字号`、`圆角`、`阴影`、`按钮`、`分类标签`、`分段控件`、`emoji 选择`、`贴纸底色`、`分类条目`、`卡片表面`、`金额`、`确认弹窗`、`空状态`。

新增区块时，同步把关键词加入脚本的 `requiredSections`。

## 8. 失败处理

- 规则扫描失败：按输出的 `file:line` 改成 token 或基础组件。
- 组件测试失败：先确认是文案/可访问标签变化，还是行为回归。
- 视觉验收失败：对照 `DESIGN.md` 记录具体偏差（颜色、间距、字号、溢出），修完重跑。
- 模拟器/导出因环境失败：记录命令与错误，明确标注「视觉验收未完成」，不要用旧图代替。

## 9. Windows 导出问题

`npx expo export --platform android` 在 Hermes 字节码阶段可能报 `hermesc.exe ... permission denied`。这是临时目录权限问题，不是代码问题。用项目内临时目录重试：

```bash
mkdir -p .tmp/hermes
TMPDIR="$PWD/.tmp/hermes" \
TEMP="$(cygpath -w "$PWD/.tmp/hermes")" \
TMP="$(cygpath -w "$PWD/.tmp/hermes")" \
npx expo export --platform android
```

仍然失败时用 `--no-bytecode` 验证 JS bundle：

```bash
npx expo export --platform android --no-bytecode
```

`.tmp/` 与 `dist/` 都不提交；导出后删除。
