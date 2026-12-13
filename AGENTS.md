# AGENTS.md — React Native + Expo 记账应用

## 语言规范

- **项目语言:** 本项目所有文档、代码注释、Git 提交信息均使用中文书写

## 项目概览

这是一个本地优先的个人记账 App，当前已实现：

- **账单**：首页展示本月收支汇总与最近账单；点按账单进入编辑，长按删除并弹出确认框。
- **记一笔**：切换支出/收入，填写金额、分类与备注；分类来自本地数据库。
- **编辑账单**：以 modal 打开，表单与「记一笔」同构，账单日期保持原值。
- **分类管理**：按支出/收入维护分类，支持新建、编辑、删除；可设置 emoji 与贴纸底色；系统分类「未分类」不可编辑或删除。
- **设计系统**：`/design-system` 展示色板、字号、组件与状态，作为 UI 改动的验收入口。
- **数据存储**：`expo-sqlite` + Drizzle ORM，离线可用，启动时自动执行迁移。
- **平台**：Android、iOS、Web；当前仅提供浅色主题（`userInterfaceStyle: light`）。

## 环境准备

- Node.js `>= 20.19.4`（React Native 0.81.5 的 `engines` 要求；CI 使用 Node 24）
- npm
- Android 开发需要 Android Studio/AVD 或 Expo Go；iOS 需要 macOS + Xcode；Web 直接使用浏览器
- 当前没有必须配置的环境变量

```bash
# 安装依赖（postinstall 会自动执行 patch-package）
npm install

# 启动开发服务器
npm start
# 然后按 'a' 启动 Android 模拟器，按 'w' 打开 Web；iOS 需在 macOS 上按 'i'
```

## 关键命令

| 任务 | 命令 |
|------|---------|
| 启动开发服务器 | `npm start` 或 `npx expo start` |
| 在 Android 上运行 | `npm run android` |
| 在 iOS 上运行 | `npm run ios` |
| 在 Web 上运行 | `npm run web` |
| 代码检查 | `npm run lint` |
| 类型检查 | `npm run typecheck` |
| 单元测试 | `npm test` |
| 测试监听 | `npm run test:watch` |
| 测试覆盖率 | `npm run test:coverage` |
| UI 规则扫描 | `node scripts/check-ui-rules.mjs` |
| UI Harness 检查 | `npm run ui:check` |
| 生成数据库迁移 | `npm run db:generate` |
| 交互式提交 | `npm run commit` |
| 本地导出 | `npx expo export --platform android` / `--platform web` |

> `package.json` 中保留了 `db:push`，但当前 `drizzle.config.ts` 使用 `driver: 'expo'`，Drizzle Kit 不支持对该驱动执行 `push`，请勿使用。

## 技术栈

- **框架:** Expo SDK 54（`expo ~54.0.33`、React Native 0.81.5、React 19.1）
- **语言:** TypeScript（严格模式）
- **导航:** Expo Router 6（基于文件的路由，位于 `app/` 目录）
- **数据库:** `expo-sqlite` 16 + Drizzle ORM 0.45 + drizzle-kit 0.30
- **状态管理:** Zustand 5
- **样式:** NativeWind 4 + Tailwind CSS 3；设计 token 位于 `theme/tokens.json`，经 `tailwind.config.js` 与 `lib/theme.ts` 共用
- **字体:** 站酷快乐体（`@expo-google-fonts/zcool-kuaile`）
- **测试:** Jest 29 + jest-expo + @testing-library/react-native
- **代码质量:** ESLint 9 + eslint-config-expo、commitlint、husky、commitizen
- **持续集成:** GitHub Actions（`.github/workflows/ci.yml`）
- **补丁管理:** patch-package（`patches/expo-sqlite+16.0.10.patch` 修复 Web SQLite worker）

## 项目结构

```text
app/                    # Expo Router 页面（基于文件的路由）
  (tabs)/
    _layout.tsx         # 底部 Tab：账单、分类
    index.tsx           # 首页：月度汇总 + 最近账单
    categories.tsx      # 分类管理
  transaction/
    new.tsx             # 记一笔（modal）
    edit.tsx            # 编辑账单（modal）
  category/
    edit.tsx            # 新建/编辑分类（modal）
  design-system.tsx     # 设计系统预览页
  _layout.tsx           # 根布局：SQLite 预热、迁移、字体、Stack
__tests__/              # 页面与布局测试（layouts/screens）
components/
  ui/                   # 基础 UI 组件（AppText/Button/Card/Input 等）
  CategoryRow.tsx       # 分类条目
  EmptyState.tsx        # 空状态
  SummaryCard.tsx       # 月度汇总卡
  TransactionForm.tsx   # 新建/编辑账单共用表单
  TransactionItem.tsx   # 账单条目
hooks/                  # 自定义 React Hooks
  use-keyboard-aware-scroll.ts
lib/
  api/                  # 数据访问层（transactions/categories CRUD）
  constants/            # 分类常量、emoji、贴纸底色
  db/                   # Drizzle 数据表、数据库客户端、迁移
  test-support/         # 测试辅助（fake DB，不计入覆盖率）
  load-categories.ts    # 分类加载与状态同步
  theme.ts              # token 类型化出口、阴影、分类色
  utils.ts              # 金额、日期、月度汇总
stores/                 # Zustand 状态存储（transactions/categories）
theme/tokens.json       # 设计 token（Tailwind 与 RN 共用）
scripts/check-ui-rules.mjs  # UI 规则扫描
patches/                # patch-package 补丁
docs/ui/                # UI Harness 说明与视觉验收截图
.kimi-code/skills/      # 项目级 skill（按需视觉验收）
DESIGN.md               # UI 唯一事实来源（SSOT）
```

## 启动与数据流

1. `app/_layout.tsx` 负责启动：Web 端先调用 `warmUpDatabase()` 等待 SQLite worker 就绪，然后通过 `useMigrations` 执行迁移、加载站酷快乐体，并调用 `loadCategories()`。
2. 页面从 Zustand store 读取数据；写操作先调用 `lib/api/`，成功后更新对应 store，保持列表即时同步。
3. `loadCategories()` 做加载去重，把结果写入分类 store；失败时记录可读错误，由页面展示重试入口。
4. `lib/db/index.ts` 通过 Proxy 延迟创建 Drizzle 实例；原生端使用同步 SQLite，Web 端依赖 SharedArrayBuffer 与预热流程。

## Expo 专用规则

- **不要直接编辑 `ios/` 或 `android/` 目录**，使用 `app.json` 配置原生设置。
- **当前插件配置：** `app.json` 的 `plugins` 为 `expo-router`、`expo-sqlite`、`expo-font`。
- **当前原生配置：** `newArchEnabled: true`；仅浅色模式；Android 启用 edge-to-edge 与 `softwareKeyboardLayoutMode: "resize"`。
- **原生目录：** `android/` 由本地 `npx expo prebuild` 生成，已被 `.gitignore` 忽略，不要提交或手动改动；Windows 环境没有 `ios/`。
- **预构建：** 仅在需要添加自定义原生代码时运行 `npx expo prebuild`。
- **热更新：** 当前未接入 `expo-updates` / EAS Update，文档中的热更新流程尚不可用。

## 数据库（SQLite + Drizzle）

```bash
# 修改数据表后生成迁移文件与 migrations.js
npm run db:generate
```

- 数据表定义位于 `lib/db/schema.ts`：
  - `transactions`：账单记录，字段包括 `id`、`amount`、`type`、`category`、`description`、`date`、`created_at`、`updated_at`。
  - `categories`：分类，字段包括 `id`、`type`、`label`、`emoji`、`tint`、`sort_order`、`is_system`、`created_at`、`updated_at`；主键为 `(type, id)`。
- 迁移文件位于 `lib/db/migrations/`：
  - `0000_gifted_stingray.sql` 创建 `transactions`。
  - `0001_classy_wolfsbane.sql` 创建 `categories` 并写入默认分类与两种类型的系统「未分类」。
  - `migrations.js` 由 drizzle-kit 自动生成，不要手动修改。
- 应用启动时通过 `drizzle-orm/expo-sqlite/migrator` 自动执行迁移。
- 不提供 `db:push`：Expo 驱动不支持 `drizzle-kit push`，表结构变更统一走“生成迁移 + 启动时迁移”。
- 修改 schema 后务必在已有数据的设备上验证迁移，不能只测试全新安装。

## 添加依赖包

```bash
# Expo 兼容包（推荐）
npx expo install <package>

# 纯 JS 包（不会破坏原生构建）
npm install <package>
```

- 除非绝对必要，不要手动链接原生模块。
- `npm install` 会触发 `postinstall` 的 `patch-package`；不要直接修改 `node_modules`，需要修复时在 `patches/` 中维护补丁。
- `patches/expo-sqlite+16.0.10.patch` 修复了 Web 端 SQLite worker 的结果长度写入问题，删除或更新 `expo-sqlite` 时需同步验证该补丁。

## 测试

```bash
# 运行所有测试
npm test

# 运行覆盖率统计（含阈值检查，报告输出到 coverage/）
npm run test:coverage

# 运行单个测试文件
npm test -- <path-to-file>

# 监听模式
npm run test:watch
```

- 测试框架: Jest + jest-expo + @testing-library/react-native
- 测试文件位于 `__tests__/`（页面与布局），以及 `components/ui/__tests__/`、`hooks/__tests__/`、`lib/__tests__/`、`stores/__tests__/` 等与源文件同目录的位置。
- 测试辅助位于 `lib/test-support/fake-db.ts`，该目录不计入覆盖率。
- 覆盖率阈值：statements 91%、branches 87%、functions 85%、lines 91%。
- 项目当前没有 Maestro `flows/`，不要执行或宣称已运行 E2E 测试；需要真机/模拟器验收时使用 `.kimi-code/skills/ui-visual-harness`。

## 代码质量检查（强制）

**完成需求或编写代码后，必须依次运行以下检查，全部通过才算完成：**

```bash
# 1. UI 规则扫描
node scripts/check-ui-rules.mjs

# 2. Linter 检查
npm run lint

# 3. 类型检查
npm run typecheck

# 4. 单元测试
npm test
```

- 涉及 UI 时直接运行 `npm run ui:check`，它已包含以上四项。
- 如果任一检查失败，必须修复后再重新运行全部检查。
- 不允许在 lint 错误、类型错误或测试失败的情况下提交代码。
- CI 在 push / pull request 到 `master` 时运行同一组检查：`npm ci`、UI 规则扫描、lint、typecheck、`npm run test:coverage`，并上传 `coverage/lcov.info`。

## UI/UX Harness（强制）

- **先读 `DESIGN.md`**，再改任何页面、组件、颜色、字号或间距。
- **只用语义 token 与基础组件**：颜色来自 `theme/tokens.json`，文字用 `AppText`，输入用 `Input`，按钮用 `Button`；禁止 `gray/slate/zinc/neutral/stone` 色系与任意 hex。
- **新组件必须登记**：从 `components/ui/index.ts` 导出，并在 `app/design-system.tsx` 展示全部状态。
- **页面只组合，不造样式**：业务页面不直接写颜色/字号；需要新模式时先加 token 或组件。
- **二次确认统一用 `ConfirmDialog`**：删除等不可逆操作不要用系统 `Alert`；输入页必须处理键盘遮挡。
- **完成前跑 `npm run ui:check`**；视觉验收（模拟器/真机/Web 截图）不纳入常态检查，按需调用 `.kimi-code/skills/ui-visual-harness`。
- 详细规则、组件清单与验收清单见 `DESIGN.md`，Harness 用法见 `docs/ui/HARNESS.md`。

## Git 提交规范

本项目使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范，通过 Commitizen 交互式提交和 commitlint 自动校验。Commit message 须使用中文书写。

### 提交代码

```bash
# 使用交互式提交（推荐）
npm run commit

# 或直接使用 git commit（需手动遵循规范）
git commit -m "feat: 添加分类管理页面"
```

### 提交类型

| 类型 | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `docs` | 文档更新 |
| `style` | 代码格式（不影响功能） |
| `refactor` | 重构 |
| `perf` | 性能优化 |
| `test` | 测试相关 |
| `chore` | 构建/工具链变动 |
| `ci` | CI/CD 配置 |
| `build` | 构建相关 |
| `revert` | 回滚提交 |

### 提交规范检查

- Husky 会在 `commit-msg` 钩子中自动运行 commitlint
- 不符合规范的提交信息会被阻止
- 配置见 `commitlint.config.js`

## 环境变量

- 当前项目没有必须配置的环境变量。
- 新增客户端可见配置时使用 `.env` 与 `process.env.EXPO_PUBLIC_*`；`.env*` 已被 `.gitignore` 忽略。
- 绝不要用 `EXPO_PUBLIC_` 前缀存储密钥 — 使用后端或 EAS Secrets。

## 构建与导出

```bash
# 导出 JS bundle（Android / Web）
npx expo export --platform android
npx expo export --platform web

# 本地原生开发构建
npx expo run:android
```

- 仓库当前没有 `eas.json`，也未接入 `expo-updates`；`eas build` / `eas update` 尚不可用，接入前不要写入发布流程。
- `dist/` 与 `.tmp/` 已被忽略，导出后不要提交。
- Windows 下 Hermes 字节码阶段可能因临时目录权限报 `hermesc.exe ... permission denied`，处理方式见 `docs/ui/HARNESS.md` 第 9 节。

## 常见陷阱

- **Metro 打包器缓存:** 如果导入异常，使用 `npx expo start --clear` 重置缓存。
- **iOS 模拟器需要 macOS:** Windows/Linux 无法构建/运行 iOS。
- **SQLite 迁移:** 始终在已有数据的设备上测试迁移，不要只测试全新安装。
- **Expo Go vs 开发构建:** Expo Go 对原生模块支持有限；需要完整原生能力时使用开发构建。
- **Web SQLite:** 需要 SharedArrayBuffer 与 worker；根布局会先预热数据库，且依赖 `patches/expo-sqlite+16.0.10.patch`。补丁缺失时重新执行 `npm install`。
- **Drizzle push:** `driver: 'expo'` 不支持 `drizzle-kit push`，请使用 `npm run db:generate`。
- **Windows 导出:** 遇到 `hermesc.exe` 权限问题，按 `docs/ui/HARNESS.md` 使用项目内临时目录或 `--no-bytecode`。
- **原生目录:** `android/` 是本地 prebuild 产物且被忽略，不要提交或直接修改。
