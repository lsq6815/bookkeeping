# 项目启动配置修复 — 实现计划

> **面向智能体工作者:** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐步实现本计划。步骤使用复选框（`- [ ]`）语法进行跟踪。

**目标:** 修复 7 个配置缺陷：NativeWind 配置、数据库迁移运行器、旧的入口文件、占位测试/导出，以及提交前 hook。

**架构:** 创建缺失的配置文件，在应用启动时接入数据库迁移，清理死代码，并为 Zustand store 添加有意义的单元测试。

**技术栈:** React Native, Expo SDK 54, NativeWind 4, Drizzle ORM, expo-sqlite, Zustand, Jest

---

### 任务 1：NativeWind tailwind 配置

**文件：**
- 创建：`tailwind.config.js`

- [ ] **步骤 1：创建 `tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

- [ ] **步骤 2：验证文件已创建**

```bash
Test-Path -LiteralPath "tailwind.config.js"
```

---

### 任务 2：NativeWind 全局 CSS

**文件：**
- 创建：`global.css`

- [ ] **步骤 1：创建 `global.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **步骤 2：验证文件已创建**

```bash
Test-Path -LiteralPath "global.css"
```

---

### 任务 3：在根布局中接入 global.css

**文件：**
- 修改：`app/_layout.tsx`

- [ ] **步骤 1：在 `app/_layout.tsx` 顶部添加 CSS 导入**

当前内容：
```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
```

替换为：
```tsx
import "../global.css";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
```

---

### 任务 4：数据库迁移运行器

**文件：**
- 创建：`types/env.d.ts`
- 创建：`lib/db/migrations/index.ts`
- 修改：`app/_layout.tsx`

- [ ] **步骤 1：创建 `types/env.d.ts`（SQL 模块声明）**

```ts
declare module "*.sql" {
  const content: string;
  export default content;
}
```

- [ ] **步骤 2：创建 `lib/db/migrations/index.ts`（迁移 barrel 文件）**

```ts
import journal from "./meta/_journal.json";
import m0000 from "./0000_gifted_stingray.sql";

const sql = m0000 as unknown as string;

export default {
  journal,
  migrations: {
    "0000_gifted_stingray": sql,
  },
};
```

- [ ] **步骤 3：在 `app/_layout.tsx` 中添加迁移运行器**

先读取文件。当前内容应为（来自任务 3）：
```tsx
import "../global.css";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
```

将组件体替换为：
```tsx
import "../global.css";
import { Stack } from "expo-router";
import { View, Text } from "react-native";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { db } from "@/lib/db";
import migrations from "@/lib/db/migrations";

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Migration error: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Migrating database...</Text>
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
```

---

### 任务 5：清理旧的入口文件

**文件：**
- 删除：`App.tsx`
- 修改：`index.ts`

- [ ] **步骤 1：删除 `App.tsx`**

```bash
Remove-Item -LiteralPath "App.tsx"
```

- [ ] **步骤 2：将 `index.ts` 重写为 expo-router 标准入口**

当前内容：
```ts
import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
```

替换为：
```ts
import "expo-router/entry";
```

---

### 任务 6：用 Zustand store 测试替换桩测试

**文件：**
- 删除：`__tests__/App.test.tsx`
- 创建：`stores/__tests__/transactions.test.ts`

- [ ] **步骤 1：删除桩测试**

```bash
Remove-Item -LiteralPath "__tests__/App.test.tsx"
```

- [ ] **步骤 2：创建 `stores/__tests__/transactions.test.ts`**

```ts
import { useTransactionStore } from "@/stores/transactions";
import type { Transaction } from "@/lib/db/schema";

describe("useTransactionStore", () => {
  const mockTransaction: Transaction = {
    id: 1,
    amount: 99.9,
    type: "expense",
    category: "food",
    description: "lunch",
    date: new Date("2026-05-19"),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    useTransactionStore.setState({ transactions: [] });
  });

  it("setTransactions 替换交易列表", () => {
    useTransactionStore.getState().setTransactions([mockTransaction]);
    expect(useTransactionStore.getState().transactions).toEqual([
      mockTransaction,
    ]);
  });

  it("addTransaction 追加到列表", () => {
    const secondTransaction: Transaction = {
      ...mockTransaction,
      id: 2,
      amount: 50,
    };

    useTransactionStore.getState().setTransactions([mockTransaction]);
    useTransactionStore.getState().addTransaction(secondTransaction);

    expect(useTransactionStore.getState().transactions).toHaveLength(2);
    expect(useTransactionStore.getState().transactions[1]).toEqual(
      secondTransaction
    );
  });

  it("初始状态为空数组", () => {
    expect(useTransactionStore.getState().transactions).toEqual([]);
  });
});
```

- [ ] **步骤 3：运行测试验证通过**

```bash
npm test
```

预期：3 个测试通过。

---

### 任务 7：占位导出文件

**文件：**
- 创建：`hooks/index.ts`
- 创建：`types/index.ts`

- [ ] **步骤 1：创建 `hooks/index.ts`**

```ts
export {};
```

- [ ] **步骤 2：创建 `types/index.ts`**

```ts
export {};
```

---

### 任务 8：提交前 Hook（仅 lint）

**文件：**
- 创建：`.husky/pre-commit`

- [ ] **步骤 1：创建 `.husky/pre-commit`**

```
npm run lint
```

---

### 任务 9：最终验证

- [ ] **步骤 1：运行 lint**

```bash
npm run lint
```
预期：无错误。

- [ ] **步骤 2：运行类型检查**

```bash
npm run typecheck
```
预期：无错误。

- [ ] **步骤 3：运行测试**

```bash
npm test
```
预期：所有测试通过。

- [ ] **步骤 4：提交所有变更**

```bash
git add -A
git commit -m "chore: finalize project setup with NativeWind, DB migrations, tests, and pre-commit hook"
```
