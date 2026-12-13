# 记账应用

[![CI](https://github.com/lsq6815/bookkeeping/actions/workflows/ci.yml/badge.svg)](https://github.com/lsq6815/bookkeeping/actions/workflows/ci.yml)

一款基于 React Native + Expo 构建的本地优先个人记账应用，支持收入与支出的记录、分类管理、账单编辑和离线使用。

## 功能特性

- **账单列表**：首页展示本月收入/支出汇总与最近账单；点按账单进入编辑，长按删除并弹出二次确认。
- **记一笔**：切换支出/收入，填写金额、分类与备注；分类来自本地数据库。
- **编辑账单**：以 modal 打开，表单与「记一笔」同构；可修改收支类型、金额、分类和备注，账单日期保持原值。
- **分类管理**：按支出/收入维护分类，支持新建、编辑和删除；可设置 emoji 与贴纸底色。
- **系统分类**：内置「未分类」，不可编辑或删除；删除普通分类后，其账单自动归入「未分类」。
- **设计系统页**：`/design-system` 展示色板、字号、组件与状态，作为 UI 改动的验收入口。
- **本地优先**：`expo-sqlite` + Drizzle ORM，数据保存在设备本地，无需联网；启动时自动执行迁移。
- **键盘避让**：输入页键盘弹起时只滚动被遮挡的输入框，主按钮可滚动到键盘上方。
- **跨平台**：支持 Android、iOS 和 Web；当前提供浅色奶油手帐主题。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Expo SDK 54（React Native 0.81、React 19.1） |
| 语言 | TypeScript（严格模式） |
| 导航 | Expo Router 6（基于文件的路由） |
| 数据库 | expo-sqlite 16 + Drizzle ORM 0.45 |
| 状态管理 | Zustand 5 |
| 样式 | NativeWind 4 + Tailwind CSS 3；设计 token 位于 `theme/tokens.json` |
| 字体 | 站酷快乐体（`@expo-google-fonts/zcool-kuaile`） |
| 测试 | Jest 29 + jest-expo + @testing-library/react-native |
| 代码质量 | ESLint 9、commitlint、husky、commitizen |
| 持续集成 | GitHub Actions |
| 补丁管理 | patch-package（修复 expo-sqlite Web worker） |

## 快速开始

### 环境要求

- Node.js `>= 20.19.4`（React Native 0.81.5 的 `engines` 要求；CI 使用 Node 24）
- npm
- Android 开发需要 Android Studio/AVD 或 Expo Go；iOS 需要 macOS + Xcode；Web 直接使用浏览器
- 当前没有必须配置的环境变量

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/lsq6815/bookkeeping.git
cd bookkeeping

# 安装依赖（postinstall 会自动执行 patch-package）
npm install

# 启动开发服务器
npm start

# 在指定平台运行
npm run android   # Android
npm run ios       # iOS（需 macOS）
npm run web       # Web
```

首次启动会自动执行数据库迁移并写入默认分类，无需单独初始化数据库。Web 端 SQLite 依赖 SharedArrayBuffer 与 `patches/expo-sqlite+16.0.10.patch`，请确保 `npm install` 完整执行。

## 项目结构

```text
app/                    # Expo Router 页面
  (tabs)/
    _layout.tsx         # 底部 Tab：账单、分类
    index.tsx           # 首页（月度汇总 + 最近账单）
    categories.tsx      # 分类管理
  transaction/
    new.tsx             # 记一笔（modal）
    edit.tsx            # 编辑账单（modal）
  category/
    edit.tsx            # 新建/编辑分类（modal）
  design-system.tsx     # 设计系统预览页
  _layout.tsx           # 根布局（SQLite 预热、迁移、字体、Stack）
__tests__/              # 页面与布局测试
components/
  ui/                   # 基础 UI 组件（AppText/Button/Card/Input 等）
  CategoryRow.tsx       # 分类条目
  EmptyState.tsx        # 空状态
  SummaryCard.tsx       # 月度汇总卡
  TransactionForm.tsx   # 新建/编辑账单共用表单
  TransactionItem.tsx   # 账单条目
hooks/                  # 自定义 React Hooks
lib/
  api/                  # 数据访问层（transactions/categories CRUD）
  constants/            # 分类常量、emoji、贴纸底色
  db/                   # Drizzle Schema、数据库客户端、迁移
  test-support/         # 测试辅助（fake DB，不计入覆盖率）
  load-categories.ts    # 分类加载与状态同步
  theme.ts              # token、阴影、分类色
  utils.ts              # 金额、日期、月度汇总
stores/                 # Zustand 状态存储
theme/tokens.json       # 设计 token（Tailwind 与 RN 共用）
scripts/check-ui-rules.mjs  # UI 规则扫描
patches/                # patch-package 补丁
docs/ui/                # UI Harness 说明与视觉验收截图
DESIGN.md               # UI 唯一事实来源（SSOT）
```

## 数据库

应用使用 SQLite 本地数据库，通过 Drizzle ORM 管理。数据库文件名为 `bookkeeping.db`，启动时由 `app/_layout.tsx` 自动执行迁移。

### 数据表结构

**transactions（账单）**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer | 主键，自增 |
| amount | real | 金额 |
| type | text | 类型：`income`（收入）/ `expense`（支出） |
| category | text | 分类 id |
| description | text | 备注（可选） |
| date | integer | 账单日期（timestamp） |
| created_at | integer | 创建时间 |
| updated_at | integer | 更新时间 |

**categories（分类）**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | text | 分类 id |
| type | text | 类型：`income` / `expense` |
| label | text | 分类名称 |
| emoji | text | 分类图标 |
| tint | text | 贴纸底色：`peach` / `butter` / `mint` / `berry` / `cream` |
| sort_order | integer | 排序值，数值越小越靠前 |
| is_system | integer | 是否为系统分类 |
| created_at | integer | 创建时间 |
| updated_at | integer | 更新时间 |

`categories` 使用 `(type, id)` 复合主键；账单通过 `type` + `category` 关联分类，找不到分类时回落到系统「未分类」。

### 迁移与种子数据

- `lib/db/migrations/0000_gifted_stingray.sql`：创建 `transactions` 表。
- `lib/db/migrations/0001_classy_wolfsbane.sql`：创建 `categories` 表，并写入餐饮、交通、购物、居住、娱乐、医疗、其他、工资、奖金、理财等默认分类，以及支出/收入两种类型的系统「未分类」。
- `lib/db/migrations/migrations.js` 由 drizzle-kit 自动生成，不要手动修改。

修改 Schema 后生成迁移：

```bash
npm run db:generate
```

`package.json` 中仍保留 `db:push` 脚本，但当前 `drizzle.config.ts` 使用 Expo 驱动，Drizzle Kit 不支持对该驱动执行 `push`，请勿使用；表结构变更统一走“生成迁移 + 应用启动时迁移”。

## 开发

### 常用命令

```bash
npm start               # 启动 Expo 开发服务器
npm run android         # Android
npm run ios             # iOS（需 macOS）
npm run web             # Web

npm run lint            # 代码检查
npm run typecheck       # 类型检查
npm test                # 运行测试
npm run test:watch      # 测试监听模式
npm run test:coverage   # 覆盖率统计（含阈值检查）
npm run ui:check        # UI 规则扫描 + lint + typecheck + Jest
node scripts/check-ui-rules.mjs  # 单独运行 UI 规则扫描

npm run db:generate     # 生成数据库迁移
npm run commit          # 交互式提交（Commitizen）
```

### 测试

- 测试框架为 Jest + jest-expo + @testing-library/react-native。
- 测试文件位于 `__tests__/`，以及 `components/ui/__tests__/`、`hooks/__tests__/`、`lib/__tests__/`、`stores/__tests__/` 等与源文件同目录的位置。
- 测试辅助位于 `lib/test-support/fake-db.ts`，不计入覆盖率。
- 覆盖率阈值：statements 91%、branches 87%、functions 85%、lines 91%。

### 质量检查与 CI

提交前必须通过以下检查：

```bash
node scripts/check-ui-rules.mjs
npm run lint
npm run typecheck
npm test
```

涉及 UI 时直接运行 `npm run ui:check`，它已包含以上四项。

GitHub Actions 在 push / pull request 到 `master` 时执行 `npm ci`、UI 规则扫描、lint、typecheck、`npm run test:coverage`，并上传覆盖率报告。

### 提交规范

本项目遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
feat: 新功能
fix: Bug 修复
docs: 文档更新
style: 代码格式
refactor: 重构
perf: 性能优化
test: 测试相关
chore: 构建/工具链变动
ci: CI/CD 配置
build: 构建相关
revert: 回滚提交
```

推荐使用交互式提交：

```bash
npm run commit
```

提交信息会由 commitlint 自动校验，不符合规范的提交将被阻止。

## 构建与导出

```bash
# 导出 JS bundle
npx expo export --platform android
npx expo export --platform web

# 本地原生开发构建
npx expo run:android
```

仓库当前没有 `eas.json`，也未接入 `expo-updates`，因此 `eas build` / `eas update` 尚不可用。需要发布正式安装包时，先补充 EAS 配置。`dist/` 与 `.tmp/` 已被忽略，导出后不要提交。

Windows 下导出可能在 Hermes 字节码阶段遇到 `hermesc.exe ... permission denied`，处理方法见 `docs/ui/HARNESS.md` 第 9 节。

## 许可证

本项目基于 [MIT 许可证](LICENSE) 开源。
