# 项目启动配置 — 设计文档

**日期:** 2026-05-19
**范围:** 修复 7 个配置缺陷；无新功能
**样式:** NativeWind (React Native 的 Tailwind)
**提交前检查:** 仅 lint

---

## 1. NativeWind 配置

需要创建两个文件：

- `tailwind.config.js` — 内容路径：`./app/**/*.{js,jsx,ts,tsx}`、`./components/**/*.{js,jsx,ts,tsx}`
- `global.css` — 标准 `@tailwind base; @tailwind components; @tailwind utilities;`

在 `app/_layout.tsx` 顶部导入 `global.css`。

## 2. 数据库迁移运行器

在 `app/_layout.tsx` 中，使用 `drizzle-orm/expo-sqlite/migrator` 中的 `useMigrations`，
在应用启动时自动执行 `lib/db/migrations/` 中的迁移。迁移进行中显示备用的加载界面。

## 3. 清理旧的入口文件

- 删除 `App.tsx`（模板样板代码；expo-router 不使用）
- 将 `index.ts` 重写为标准的 expo-router 入口：`import 'expo-router/entry';`

## 4. 替换桩测试

- 删除 `__tests__/App.test.tsx`（测试的是本地 `Greeting` 组件，非项目代码）
- 创建 `stores/__tests__/transactions.test.ts`，测试：
  - `setTransactions` 正确替换交易数组
  - `addTransaction` 正确追加新交易

## 5. 占位导出文件

创建两个 barrel 文件，使 git 能跟踪空目录：

- `hooks/index.ts` — 空的导出占位符
- `types/index.ts` — 空的导出占位符

## 6. 提交前 Hook

修改 `.husky/pre-commit`，执行：`npm run lint`

## 验证

所有变更完成后，运行强制检查：

```bash
npm run lint
npm run typecheck
npm test
```

三项均须通过。
