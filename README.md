# 记账应用

[![CI](https://github.com/lsq6815/bookkeeping/actions/workflows/ci.yml/badge.svg)](https://github.com/lsq6815/bookkeeping/actions/workflows/ci.yml)

一款基于 React Native + Expo 构建的轻量级个人记账应用，支持收入与支出的记录、分类和管理。

## 功能特性

- 收入/支出记录与分类
- 本地 SQLite 数据存储，无需联网
- 流畅的原生动画与手势交互
- 跨平台支持（Android、iOS）

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React Native + Expo SDK 54 |
| 语言 | TypeScript（严格模式） |
| 导航 | Expo Router（基于文件的路由） |
| 数据库 | expo-sqlite + Drizzle ORM |
| 状态管理 | Zustand |
| 样式 | NativeWind（Tailwind CSS for RN） |
| 动画 | React Native Reanimated |
| 代码规范 | ESLint + Conventional Commits |

## 快速开始

### 环境要求

- Node.js 18+
- npm 或 pnpm
- Android Studio（Android 开发）或 Xcode（iOS 开发，需 macOS）

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/lsq6815/bookkeeping.git
cd bookkeeping

# 安装依赖
npm install

# 启动开发服务器
npx expo start

# 在指定平台运行
npx expo start --android   # Android
npx expo start --ios       # iOS（需 macOS）
npx expo start --web       # Web
```

## 项目结构

```
app/                    # Expo Router 页面
  (tabs)/               # Tab 导航分组
    _layout.tsx         # Tab 布局配置
    index.tsx           # 首页（账单列表）
  _layout.tsx           # 根布局（Stack 导航）
components/             # 共享 UI 组件
hooks/                  # 自定义 React Hooks
lib/
  api/                  # 数据访问层（CRUD 操作）
  db/                   # 数据库配置与 Schema
    schema.ts           # Drizzle 数据表定义
    migrations/         # 数据库迁移文件
stores/                 # Zustand 状态存储
types/                  # 共享 TypeScript 类型
assets/                 # 静态资源（图片、字体）
```

## 数据库

应用使用 SQLite 本地数据库，通过 Drizzle ORM 管理。

### 数据表结构

**transactions（交易记录）**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer | 主键，自增 |
| amount | real | 金额 |
| type | text | 类型：`income`（收入）/ `expense`（支出） |
| category | text | 分类 |
| description | text | 备注（可选） |
| date | integer | 交易日期 |
| created_at | integer | 创建时间 |
| updated_at | integer | 更新时间 |

### 数据库操作

```bash
# 修改 Schema 后生成迁移文件
npm run db:generate

# 推送 Schema 到本地数据库（开发用）
npm run db:push
```

## 开发

### 常用命令

```bash
npm run lint          # 代码检查
npm run typecheck     # 类型检查
npm test              # 运行测试
npm run test:coverage # 覆盖率统计（含阈值检查）
npm run test:watch    # 测试监听模式
npm run commit        # 交互式提交（Commitizen）
```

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
```

推荐使用交互式提交：

```bash
npm run commit
```

提交信息会由 commitlint 自动校验，不符合规范的提交将被阻止。

## 构建

```bash
# 开发构建（用于测试原生功能）
eas build --profile development

# 生产构建
eas build --profile production
```

## 许可证

本项目基于 [MIT 许可证](LICENSE) 开源。
