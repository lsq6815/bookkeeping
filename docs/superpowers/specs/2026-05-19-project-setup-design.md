# Project Setup — Design Doc

**Date:** 2026-05-19
**Scope:** Fix 7 setup defects; no new features
**Styling:** NativeWind (Tailwind for React Native)
**Pre-commit:** lint only

---

## 1. NativeWind Configuration

Two files need to be created:

- `tailwind.config.js` — content paths: `./app/**/*.{js,jsx,ts,tsx}`, `./components/**/*.{js,jsx,ts,tsx}`
- `global.css` — standard `@tailwind base; @tailwind components; @tailwind utilities;`

Import `global.css` in `app/_layout.tsx` at the top.

## 2. Database Migration Runner

In `app/_layout.tsx`, use `useMigrations` from `drizzle-orm/expo-sqlite/migrator` to
automatically run migrations from `lib/db/migrations/` on app launch. Show a fallback
loading screen while migrations are in progress.

## 3. Clean Up Stale Entry Files

- Delete `App.tsx` (template boilerplate; expo-router does not use it)
- Rewrite `index.ts` to the standard expo-router entry: `import 'expo-router/entry';`

## 4. Replace Stub Test

- Delete `__tests__/App.test.tsx` (tests a local `Greeting` component, not project code)
- Create `stores/__tests__/transactions.test.ts` testing:
  - `setTransactions` correctly replaces the transactions array
  - `addTransaction` correctly appends a new transaction

## 5. Placeholder Export Files

Create two barrel files so git tracks the empty directories:

- `hooks/index.ts` — empty export placeholder
- `types/index.ts` — empty export placeholder

## 6. Pre-commit Hook

Modify `.husky/pre-commit` to run: `npm run lint`

## Verification

After all changes, run the mandatory checks:

```bash
npm run lint
npm run typecheck
npm test
```

All three must pass.
