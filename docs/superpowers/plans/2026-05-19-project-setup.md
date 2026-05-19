# Project Setup Fix — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix 7 setup defects: NativeWind config, DB migration runner, stale entry files, placeholder tests/exports, and pre-commit hook.

**Architecture:** Create missing config files, wire up DB migrations on app launch, clean dead code, and add a meaningful unit test for the Zustand store.

**Tech Stack:** React Native, Expo SDK 54, NativeWind 4, Drizzle ORM, expo-sqlite, Zustand, Jest

---

### Task 1: NativeWind tailwind config

**Files:**
- Create: `tailwind.config.js`

- [ ] **Step 1: Create `tailwind.config.js`**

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

- [ ] **Step 2: Verify file exists**

```bash
Test-Path -LiteralPath "tailwind.config.js"
```

---

### Task 2: NativeWind global CSS

**Files:**
- Create: `global.css`

- [ ] **Step 1: Create `global.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 2: Verify file exists**

```bash
Test-Path -LiteralPath "global.css"
```

---

### Task 3: Wire global.css into root layout

**Files:**
- Modify: `app/_layout.tsx`

- [ ] **Step 1: Add CSS import at top of `app/_layout.tsx`**

Current content:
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

Replace with:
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

### Task 4: Database migration runner

**Files:**
- Create: `types/env.d.ts`
- Create: `lib/db/migrations/index.ts`
- Modify: `app/_layout.tsx`

- [ ] **Step 1: Create `types/env.d.ts` (SQL module declaration)**

```ts
declare module "*.sql" {
  const content: string;
  export default content;
}
```

- [ ] **Step 2: Create `lib/db/migrations/index.ts` (migration barrel)**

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

- [ ] **Step 3: Add migration runner to `app/_layout.tsx`**

Read the file first. Content should be (from Task 3):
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

Replace component body with:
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

### Task 5: Clean up stale entry files

**Files:**
- Delete: `App.tsx`
- Modify: `index.ts`

- [ ] **Step 1: Delete `App.tsx`**

```bash
Remove-Item -LiteralPath "App.tsx"
```

- [ ] **Step 2: Rewrite `index.ts` to expo-router standard entry**

Current content:
```ts
import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
```

Replace with:
```ts
import "expo-router/entry";
```

---

### Task 6: Replace stub test with Zustand store test

**Files:**
- Delete: `__tests__/App.test.tsx`
- Create: `stores/__tests__/transactions.test.ts`

- [ ] **Step 1: Delete stub test**

```bash
Remove-Item -LiteralPath "__tests__/App.test.tsx"
```

- [ ] **Step 2: Create `stores/__tests__/transactions.test.ts`**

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

  it("setTransactions replaces the transaction list", () => {
    useTransactionStore.getState().setTransactions([mockTransaction]);
    expect(useTransactionStore.getState().transactions).toEqual([
      mockTransaction,
    ]);
  });

  it("addTransaction appends to the list", () => {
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

  it("starts with an empty array", () => {
    expect(useTransactionStore.getState().transactions).toEqual([]);
  });
});
```

- [ ] **Step 3: Run tests to verify they pass**

```bash
npm test
```

Expected: 3 tests pass.

---

### Task 7: Placeholder export files

**Files:**
- Create: `hooks/index.ts`
- Create: `types/index.ts`

- [ ] **Step 1: Create `hooks/index.ts`**

```ts
export {};
```

- [ ] **Step 2: Create `types/index.ts`**

```ts
export {};
```

---

### Task 8: Pre-commit hook (lint only)

**Files:**
- Create: `.husky/pre-commit`

- [ ] **Step 1: Create `.husky/pre-commit`**

```
npm run lint
```

---

### Task 9: Final verification

- [ ] **Step 1: Run lint**

```bash
npm run lint
```
Expected: No errors.

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```
Expected: No errors.

- [ ] **Step 3: Run tests**

```bash
npm test
```
Expected: All tests pass.

- [ ] **Step 4: Commit all changes**

```bash
git add -A
git commit -m "chore: finalize project setup with NativeWind, DB migrations, tests, and pre-commit hook"
```
