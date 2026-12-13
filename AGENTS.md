# AGENTS.md — React Native + Expo 记账应用

## 语言规范

- **项目语言:** 本项目所有文档、代码注释、Git 提交信息均使用中文书写

## 项目初始化

```bash
# 初始化（仅首次创建时）
npx create-expo-app . --template blank-typescript

# 安装依赖
npm install

# 启动开发服务器
npx expo start
# 然后按 'a' 启动 Android 模拟器，按 'i' 启动 iOS 模拟器
```

## 关键命令

| 任务 | 命令 |
|------|---------|
| 启动开发服务器 | `npx expo start` |
| 在 Android 上运行 | `npx expo start --android` |
| 在 iOS 上运行 | `npx expo start --ios` |
| 代码检查 | `npm run lint` |
| 类型检查 | `npm run typecheck` |
| 单元测试 | `npm test` |
| 测试覆盖率 | `npm run test:coverage` |
| UI Harness 检查 | `npm run ui:check` |
| 预构建（导出原生代码） | `npx expo prebuild` |
| 构建应用商店版本 | `eas build --platform [ios\|android]` |
| 热更新 | `eas update --branch [preview\|production]` |

## 技术栈

- **框架:** React Native + Expo（优先使用托管工作流）
- **语言:** TypeScript
- **导航:** Expo Router（基于文件的路由，位于 `app/` 目录）
- **数据库:** `expo-sqlite` + Drizzle ORM
- **状态管理:** Zustand 或 React Query
- **样式:** NativeWind（Tailwind for RN）或 StyleSheet

## 项目结构

```
app/                    # Expo Router 页面（基于文件的路由）
  (tabs)/               # Tab 分组
  _layout.tsx           # 根布局
__tests__/              # 页面与布局测试
jest/                   # Jest 全局 setup 与 CSS mock
components/             # 共享 UI 组件
  ui/                   # 基础 UI 组件（AppText/Button/Card/Input 等）
theme/                  # 设计 token（JSON，Tailwind 与 RN 共用）
docs/ui/                # UI Harness 说明与视觉验收截图
.kimi-code/skills/      # 项目级 skill（按需视觉验收）
DESIGN.md               # UI 唯一事实来源（SSOT）
hooks/                  # 自定义 React Hooks
lib/                    # 工具函数、数据库配置、API 客户端
  db/                   # Drizzle 数据表和迁移文件
  test-support/         # 测试辅助（fake DB 等，不计入覆盖率）
  utils.ts              # 辅助函数
stores/                 # Zustand 状态存储
assets/                 # 图片、字体、图标
types/                  # 共享 TypeScript 类型
```

## Expo 专用规则

- **不要直接编辑 `ios/` 或 `android/` 目录**，除非已导出。使用 `app.json` / `app.config.ts` 配置原生设置。
- **插件配置在 `app.json` 中：** 原生模块通过 `expo install <package>` 安装，并在 `app.json` 的 plugins 数组中配置。
- **热更新:** 使用 `expo-updates` 进行无线热修复。生产环境 Bug 可不经过应用商店审核直接修复。
- **预构建:** 运行 `npx expo prebuild` 会生成原生目录。仅在需要添加自定义原生代码时使用。

## 数据库（SQLite + Drizzle）

```bash
# 修改数据表后生成迁移文件
npx drizzle-kit generate

# 开发时推送数据表到本地数据库
npx drizzle-kit push
```

- 数据表定义位于 `lib/db/schema.ts`
- 迁移文件位于 `lib/db/migrations/`，其中 `migrations.js` 由 drizzle-kit 自动生成，不要手动修改
- 应用启动时通过 `drizzle-orm/expo-sqlite/migrator` 自动执行迁移

## 添加依赖包

```bash
# Expo 兼容包（推荐）
npx expo install <package>

# 纯 JS 包（不会破坏原生构建）
npm install <package>

# 避免:** 除非绝对必要，不要手动链接原生模块
```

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

# 使用 Maestro 进行 E2E 测试（RN 推荐）
maestro test flows/<test>.yaml
```

- 测试框架: Jest + jest-expo + @testing-library/react-native
- 测试文件放在 `__tests__/` 目录或与源文件同目录（`*.test.ts(x)`）
- Jest 配置位于 `jest.config.js`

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
- 如果任一检查失败，必须修复后再重新运行全部检查
- 不允许在 lint 错误、类型错误或测试失败的情况下提交代码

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
git commit -m "feat: 添加账单列表页面"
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

- 使用 `.env` 和 `process.env.EXPO_PUBLIC_*` 存储可暴露在客户端的值
- 绝不要用 `EXPO_PUBLIC_` 前缀存储密钥 — 使用后端或 EAS Secrets

## 构建与部署

```bash
# 开发构建（用于测试原生功能）
eas build --profile development

# 生产构建
eas build --profile production

# 配置 EAS
npx eas-cli login
npx eas build:configure
```

## 常见陷阱

- **Metro 打包器缓存:** 如果导入异常，使用 `npx expo start --clear` 重置缓存
- **iOS 模拟器需要 macOS:** Windows/Linux 无法构建/运行 iOS
- **SQLite 迁移:** 始终在已有数据的设备上测试迁移，不要只测试全新安装
- **Expo Go vs 开发构建:** Expo Go 对原生模块支持有限。使用开发构建以使用完整原生功能（SQLite、MLKit 等）
