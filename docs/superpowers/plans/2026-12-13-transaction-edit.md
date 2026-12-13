# 账单条目编辑实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让首页账单条目可点按进入编辑，修改收支类型、金额、分类、备注后立即同步列表，长按删除保持不变。

**Architecture:** 把「记一笔」表单抽成共享的 `components/TransactionForm.tsx`，新建页与新增的编辑页各自只做薄壳。数据层新增 `updateTransaction` API 与 store 更新动作，编辑页从内存 store 按 id 取记录，保存后原地替换。

**Tech Stack:** React Native + Expo Router、TypeScript、Drizzle ORM + expo-sqlite、Zustand、Jest + @testing-library/react-native。

## Global Constraints

- 项目文档、代码注释、Git 提交信息一律使用中文。
- 只使用 `theme/tokens.json` 的语义 token；禁止 `gray/slate/zinc/neutral/stone` 色系与任意 hex。
- 页面文字使用 `AppText`，输入使用 `Input`，按钮使用 `Button`。
- 可点击元素保留 `accessibilityRole="button"` 与可访问标签；触控区不小于 44×44。
- 不新增第三方依赖，不修改 `android/`、`ios/` 原生目录，不修改数据库 schema 或迁移。
- 编辑账单时 `date`、`createdAt`、`id` 保持原值，只刷新 `updatedAt`。
- 全部任务完成后 `npm run ui:check` 必须通过。

## File Structure

| 文件 | 职责 |
|---|---|
| `lib/api/transactions.ts` | 账单数据访问；新增 `updateTransaction(id, patch)`。 |
| `stores/transactions.ts` | 账单内存状态；新增按 id 替换的 `updateTransaction(transaction)`。 |
| `components/TransactionForm.tsx` | 新建与编辑共用的账单表单、校验、键盘避让、保存逻辑。 |
| `app/transaction/new.tsx` | 「记一笔」薄壳，渲染新建模式表单。 |
| `app/transaction/edit.tsx` | 「编辑账单」薄壳，按路由参数取记录并渲染编辑模式表单。 |
| `app/_layout.tsx` | 注册 `transaction/edit` modal 与标题。 |
| `components/TransactionItem.tsx` | 账单项增加点按回调与新的可访问提示。 |
| `app/(tabs)/index.tsx` | 首页列表点按跳转编辑页。 |
| `app/design-system.tsx` | 账单项预览补上点按回调。 |
| `components/ui/__tests__/ui.test.tsx` | 账单项点按/长按测试。 |
| `app/design-system.tsx` 之外的测试 | 见各任务。 |

`TransactionForm` 是业务组件，组合 `components/ui` 的基础组件并依赖 router、API 与 stores；它不像基础 UI 组件那样登记到设计系统页，改在 `DESIGN.md` 的业务组件表中说明，并由新建页、编辑页的测试覆盖。

---

### Task 1: 账单更新 API

**Files:**
- Modify: `lib/api/transactions.ts`
- Test: `lib/__tests__/api-transactions.test.ts`

**Interfaces:**
- Consumes: `db`、`transactions` 表定义。
- Produces:
  - `export interface TransactionPatch { amount: number; type: TransactionType; category: string; description: string | null }`
  - `export async function updateTransaction(id: number, patch: TransactionPatch): Promise<Transaction | undefined>`

- [ ] **Step 1: 写失败测试**

在 `lib/__tests__/api-transactions.test.ts` 顶部补充导入：

```ts
import {
  addTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from '@/lib/api/transactions';
import {
  getCalls,
  getInsertedValues,
  getUpdatedValues,
  queueSelect,
  resetFakeDb,
} from '@/lib/test-support/fake-db';
```

在 `describe('transactions API')` 内追加：

```ts
  it('updateTransaction 写入 patch 与更新时间', async () => {
    const patch = {
      amount: 30,
      type: 'income' as const,
      category: 'salary',
      description: null,
    };

    const result = await updateTransaction(1, patch);

    expect(getCalls()).toContain('update');
    expect(getUpdatedValues()).toEqual([
      {
        ...patch,
        updatedAt: expect.any(Date),
      },
    ]);
    expect(result).toEqual(expect.objectContaining(patch));
  });
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- lib/__tests__/api-transactions.test.ts`

Expected: FAIL，提示 `updateTransaction is not a function` 或导入失败。

- [ ] **Step 3: 实现 API**

把 `lib/api/transactions.ts` 改为：

```ts
import { desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { transactions } from '@/lib/db/schema';
import type { TransactionType } from '@/lib/constants/categories';

export interface TransactionPatch {
  amount: number;
  type: TransactionType;
  category: string;
  description: string | null;
}

export async function getTransactions() {
  return db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.date), desc(transactions.id))
    .all();
}

export async function addTransaction(data: typeof transactions.$inferInsert) {
  return db.insert(transactions).values(data).returning().get();
}

export async function updateTransaction(id: number, patch: TransactionPatch) {
  return db
    .update(transactions)
    .set({
      amount: patch.amount,
      type: patch.type,
      category: patch.category,
      description: patch.description,
      updatedAt: new Date(),
    })
    .where(eq(transactions.id, id))
    .returning()
    .get();
}

export async function deleteTransaction(id: number) {
  return db.delete(transactions).where(eq(transactions.id, id)).run();
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test -- lib/__tests__/api-transactions.test.ts`

Expected: PASS，全部用例通过。

- [ ] **Step 5: 提交**

```bash
git add lib/api/transactions.ts lib/__tests__/api-transactions.test.ts
git commit -m "feat: 新增账单更新接口"
```

---

### Task 2: 账单 store 更新动作

**Files:**
- Modify: `stores/transactions.ts`
- Test: `stores/__tests__/transactions.test.ts`

**Interfaces:**
- Consumes: `Transaction` 类型。
- Produces: `useTransactionStore.getState().updateTransaction(transaction: Transaction): void`，按 `id` 替换数组中的记录。

- [ ] **Step 1: 写失败测试**

在 `stores/__tests__/transactions.test.ts` 的 `describe('useTransactionStore')` 内追加：

```ts
  it("updateTransaction 按 id 替换记录", () => {
    const updated: Transaction = {
      ...mockTransaction,
      amount: 120,
      description: "晚餐",
    };
    const second: Transaction = {
      ...mockTransaction,
      id: 2,
      amount: 50,
    };

    useTransactionStore
      .getState()
      .setTransactions([mockTransaction, second]);
    useTransactionStore.getState().updateTransaction(updated);

    expect(useTransactionStore.getState().transactions).toEqual([
      updated,
      second,
    ]);
  });

  it("updateTransaction 对不存在的 id 不改变列表", () => {
    const second: Transaction = { ...mockTransaction, id: 2 };

    useTransactionStore
      .getState()
      .setTransactions([mockTransaction, second]);
    useTransactionStore
      .getState()
      .updateTransaction({ ...mockTransaction, id: 999 });

    expect(useTransactionStore.getState().transactions).toEqual([
      mockTransaction,
      second,
    ]);
  });
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- stores/__tests__/transactions.test.ts`

Expected: FAIL，提示 `updateTransaction is not a function`。

- [ ] **Step 3: 实现 store 动作**

把 `stores/transactions.ts` 改为：

```ts
import { create } from 'zustand';
import { Transaction } from '@/lib/db/schema';

interface TransactionStore {
  transactions: Transaction[];
  setTransactions: (transactions: Transaction[]) => void;
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (transaction: Transaction) => void;
  removeTransaction: (id: number) => void;
  reassignCategory: (
    type: Transaction['type'],
    fromId: string,
    toId: string
  ) => void;
}

export const useTransactionStore = create<TransactionStore>((set) => ({
  transactions: [],
  setTransactions: (transactions) => set({ transactions }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [...state.transactions, transaction],
    })),
  updateTransaction: (transaction) =>
    set((state) => ({
      transactions: state.transactions.map((item) =>
        item.id === transaction.id ? transaction : item
      ),
    })),
  removeTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    })),
  reassignCategory: (type, fromId, toId) =>
    set((state) => ({
      transactions: state.transactions.map((transaction) =>
        transaction.type === type && transaction.category === fromId
          ? { ...transaction, category: toId }
          : transaction
      ),
    })),
}));
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test -- stores/__tests__/transactions.test.ts`

Expected: PASS，原有与新增用例全部通过。

- [ ] **Step 5: 提交**

```bash
git add stores/transactions.ts stores/__tests__/transactions.test.ts
git commit -m "feat: 新增账单状态更新动作"
```

---

### Task 3: 抽取共享账单表单

**Files:**
- Create: `components/TransactionForm.tsx`
- Modify: `app/transaction/new.tsx`
- Test: `__tests__/screens/new-transaction.test.tsx`（既有测试，作为重构安全网）

**Interfaces:**
- Consumes: `addTransaction`、`updateTransaction` API；`useCategoryStore`、`useTransactionStore`。
- Produces: `export function TransactionForm({ transaction }: { transaction?: Transaction })`。不传 `transaction` 为新建模式，传入为编辑模式。

- [ ] **Step 1: 运行既有测试作为基线**

Run: `npm test -- __tests__/screens/new-transaction.test.tsx`

Expected: PASS，确认抽取前新建流程全部通过。

- [ ] **Step 2: 创建共享表单**

创建 `components/TransactionForm.tsx`：

```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Button,
  Chip,
  Input,
  Screen,
  SectionLabel,
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui';
import {
  addTransaction,
  updateTransaction as updateTransactionRecord,
} from '@/lib/api/transactions';
import type { TransactionType } from '@/lib/constants/categories';
import type { Transaction } from '@/lib/db/schema';
import { loadCategories } from '@/lib/load-categories';
import { parseAmount } from '@/lib/utils';
import { useCategoryStore } from '@/stores/categories';
import { useTransactionStore } from '@/stores/transactions';

const TYPE_OPTIONS: SegmentedOption<TransactionType>[] = [
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
];

interface TransactionFormProps {
  transaction?: Transaction;
}

export function TransactionForm({ transaction }: TransactionFormProps) {
  const router = useRouter();
  const isEditing = Boolean(transaction);
  const addTransactionToStore = useTransactionStore(
    (state) => state.addTransaction
  );
  const updateTransactionInStore = useTransactionStore(
    (state) => state.updateTransaction
  );
  const categories = useCategoryStore((state) => state.categories);
  const isCategoriesLoaded = useCategoryStore((state) => state.isLoaded);
  const isCategoriesLoading = useCategoryStore((state) => state.isLoading);
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? 'expense'
  );
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : ''
  );
  const [category, setCategory] = useState(transaction?.category ?? '');
  const [description, setDescription] = useState(
    transaction?.description ?? ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
      setTimeout(
        () => scrollRef.current?.scrollToEnd({ animated: true }),
        120
      );
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const typeCategories = useMemo(
    () => categories.filter((item) => item.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (!isCategoriesLoaded) {
      void loadCategories();
    }
  }, [isCategoriesLoaded]);

  useEffect(() => {
    if (
      typeCategories.length > 0 &&
      !typeCategories.some((item) => item.id === category)
    ) {
      setCategory(typeCategories[0].id);
    }
  }, [typeCategories, category]);

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    if (!category) {
      Alert.alert('缺少分类', '请先选择一个分类');
      return;
    }

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      Alert.alert('金额无效', '请输入大于 0 的金额');
      return;
    }

    setIsSaving(true);
    try {
      const patch = {
        amount: parsedAmount,
        type,
        category,
        description: description.trim() || null,
      };

      if (transaction) {
        const saved = await updateTransactionRecord(transaction.id, patch);

        if (!saved) {
          throw new Error('未能保存账单');
        }

        updateTransactionInStore(saved);
      } else {
        const saved = await addTransaction({ ...patch, date: new Date() });

        if (!saved) {
          throw new Error('未能写入账单');
        }

        addTransactionToStore(saved);
      }

      router.back();
    } catch (error: unknown) {
      Alert.alert(
        '保存失败',
        error instanceof Error ? error.message : '请稍后重试'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen edges={['bottom']}>
      <ScrollView
        ref={scrollRef}
        className="flex-1 px-page"
        contentContainerStyle={{ paddingBottom: 40 + keyboardHeight }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <SegmentedControl
          className="mt-4"
          options={TYPE_OPTIONS}
          value={type}
          onChange={setType}
        />

        <View className="mt-6">
          <SectionLabel hint="必填">金额</SectionLabel>
          <Input
            size="lg"
            className="mt-2"
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
            accessibilityLabel="金额"
          />
        </View>

        <View className="mt-6">
          <SectionLabel>分类</SectionLabel>
          {typeCategories.length === 0 ? (
            <AppText variant="caption" tone="muted" className="mt-2">
              {isCategoriesLoading
                ? '正在加载分类…'
                : '暂时没有可用分类，去「分类」页添加一个吧'}
            </AppText>
          ) : (
            <View className="mt-2 flex-row flex-wrap justify-between">
              {typeCategories.map((item) => (
                <Chip
                  key={item.id}
                  className="mb-3 w-[31%]"
                  label={item.label}
                  emoji={item.emoji}
                  selected={item.id === category}
                  onPress={() => setCategory(item.id)}
                />
              ))}
            </View>
          )}
        </View>

        <View className="mt-3">
          <SectionLabel>备注</SectionLabel>
          <Input
            className="mt-2"
            value={description}
            onChangeText={setDescription}
            placeholder="添加备注（可选）"
            maxLength={50}
            accessibilityLabel="备注"
            onFocus={() => {
              setTimeout(
                () => scrollRef.current?.scrollToEnd({ animated: true }),
                250
              );
            }}
          />
        </View>

        <Button
          label={isSaving ? '保存中…' : '保存'}
          loading={isSaving}
          size="lg"
          className="mt-8"
          onPress={handleSave}
        />
        <AppText variant="caption" tone="muted" className="mt-4 text-center">
          {isEditing
            ? '修改会立即同步到账单列表'
            : '记完这一笔，继续好好生活'}
        </AppText>
      </ScrollView>
    </Screen>
  );
}
```

- [ ] **Step 3: 精简新建页**

把 `app/transaction/new.tsx` 整体替换为：

```tsx
import { TransactionForm } from '@/components/TransactionForm';

export default function NewTransactionScreen() {
  return <TransactionForm />;
}
```

- [ ] **Step 4: 运行既有测试确认无回归**

Run: `npm test -- __tests__/screens/new-transaction.test.tsx`

Expected: PASS，8 个用例全部通过。

- [ ] **Step 5: 类型检查**

Run: `npm run typecheck`

Expected: 无错误。

- [ ] **Step 6: 提交**

```bash
git add components/TransactionForm.tsx app/transaction/new.tsx
git commit -m "refactor: 抽取账单表单组件"
```

---

### Task 4: 编辑账单页面与路由

**Files:**
- Create: `app/transaction/edit.tsx`
- Modify: `app/_layout.tsx`
- Test: `__tests__/screens/edit-transaction.test.tsx`

**Interfaces:**
- Consumes: `TransactionForm`；`useTransactionStore`；路由参数 `id`。
- Produces: 路由 `/transaction/edit?id=<id>`，modal 标题「编辑账单」；找不到记录时展示「账单不存在」与「返回」。

- [ ] **Step 1: 写失败测试**

创建 `__tests__/screens/edit-transaction.test.tsx`：

```tsx
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import EditTransactionScreen from '@/app/transaction/edit';
import { updateTransaction } from '@/lib/api/transactions';
import { loadCategories } from '@/lib/load-categories';
import type { Category, Transaction } from '@/lib/db/schema';
import { useCategoryStore } from '@/stores/categories';
import { useTransactionStore } from '@/stores/transactions';

jest.mock('@/lib/api/transactions', () => ({
  addTransaction: jest.fn(),
  updateTransaction: jest.fn(),
}));

jest.mock('@/lib/load-categories', () => ({
  loadCategories: jest.fn(),
}));

const mockPush = jest.fn();
const mockBack = jest.fn();
const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

const foodCategory: Category = {
  id: 'food',
  type: 'expense',
  label: '餐饮',
  emoji: '🍜',
  tint: 'peach',
  sortOrder: 100,
  isSystem: false,
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

const salaryCategory: Category = {
  id: 'salary',
  type: 'income',
  label: '工资',
  emoji: '💰',
  tint: 'butter',
  sortOrder: 100,
  isSystem: false,
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

const lunchTransaction: Transaction = {
  id: 1,
  amount: 28.5,
  type: 'expense',
  category: 'food',
  description: '午餐',
  date: new Date(2026, 11, 13),
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

beforeEach(() => {
  jest.clearAllMocks();
  alertSpy.mockClear();
  (useRouter as jest.Mock).mockReturnValue({
    push: mockPush,
    back: mockBack,
    replace: jest.fn(),
  });
  (useLocalSearchParams as jest.Mock).mockReturnValue({ id: '1' });
  useTransactionStore.setState({ transactions: [lunchTransaction] });
  useCategoryStore.setState({
    categories: [foodCategory, salaryCategory],
    isLoaded: true,
    isLoading: false,
    error: null,
  });
  (loadCategories as jest.Mock).mockResolvedValue(undefined);
  (updateTransaction as jest.Mock).mockImplementation(
    async (id: number, patch: Record<string, unknown>) => ({
      ...lunchTransaction,
      id,
      ...patch,
      updatedAt: new Date(),
    })
  );
});

describe('EditTransactionScreen', () => {
  it('回填账单并在保存时调用更新', async () => {
    const { getByLabelText, getByRole, findByRole } = render(
      <EditTransactionScreen />
    );

    expect(getByLabelText('金额').props.value).toBe('28.5');
    expect(getByLabelText('备注').props.value).toBe('午餐');

    await findByRole('button', { name: '餐饮' });
    expect(
      getByRole('button', { name: '餐饮' }).props.accessibilityState
    ).toMatchObject({ selected: true });

    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(updateTransaction).toHaveBeenCalledWith(1, {
        amount: 28.5,
        type: 'expense',
        category: 'food',
        description: '午餐',
      })
    );
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(useTransactionStore.getState().transactions[0]).toMatchObject({
      id: 1,
      amount: 28.5,
      description: '午餐',
    });
  });

  it('切换收支类型后分类回落到新类型第一项并保存', async () => {
    const { getByRole, findByRole } = render(<EditTransactionScreen />);

    await findByRole('button', { name: '餐饮' });
    fireEvent.press(getByRole('button', { name: '收入' }));

    await waitFor(() =>
      expect(
        getByRole('button', { name: '工资' }).props.accessibilityState
      ).toMatchObject({ selected: true })
    );

    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(updateTransaction).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ type: 'income', category: 'salary' })
      )
    );
  });

  it('编辑后金额与备注写入 store', async () => {
    const { getByLabelText, getByRole, findByRole } = render(
      <EditTransactionScreen />
    );

    await findByRole('button', { name: '餐饮' });
    fireEvent.changeText(getByLabelText('金额'), '88');
    fireEvent.changeText(getByLabelText('备注'), '  晚餐  ');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(updateTransaction).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ amount: 88, description: '晚餐' })
      )
    );

    await waitFor(() =>
      expect(useTransactionStore.getState().transactions[0]).toMatchObject({
        amount: 88,
        description: '晚餐',
      })
    );
  });

  it('账单不存在时展示提示并可返回', () => {
    useTransactionStore.setState({ transactions: [] });

    const { getByText, getByRole } = render(<EditTransactionScreen />);

    expect(getByText('账单不存在')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: '返回' }));

    expect(mockBack).toHaveBeenCalled();
  });

  it('保存失败时提示错误信息', async () => {
    (updateTransaction as jest.Mock).mockRejectedValue(new Error('磁盘满了'));

    const { getByRole, findByRole } = render(<EditTransactionScreen />);

    await findByRole('button', { name: '餐饮' });
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '磁盘满了')
    );
  });

  it('保存抛非 Error 时使用兜底文案', async () => {
    (updateTransaction as jest.Mock).mockRejectedValue('boom');

    const { getByRole, findByRole } = render(<EditTransactionScreen />);

    await findByRole('button', { name: '餐饮' });
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '请稍后重试')
    );
  });

  it('更新返回空记录时提示失败', async () => {
    (updateTransaction as jest.Mock).mockResolvedValue(undefined);

    const { getByRole, findByRole } = render(<EditTransactionScreen />);

    await findByRole('button', { name: '餐饮' });
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '未能保存账单')
    );
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- __tests__/screens/edit-transaction.test.tsx`

Expected: FAIL，提示找不到模块 `@/app/transaction/edit`。

- [ ] **Step 3: 创建编辑页**

创建 `app/transaction/edit.tsx`：

```tsx
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TransactionForm } from '@/components/TransactionForm';
import { AppText, Button, Screen } from '@/components/ui';
import { useTransactionStore } from '@/stores/transactions';

export default function EditTransactionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const transactionId = Number(params.id);
  const transaction = useTransactionStore((state) =>
    state.transactions.find((item) => item.id === transactionId)
  );

  if (!transaction) {
    return (
      <Screen edges={['bottom']}>
        <View className="flex-1 items-center justify-center px-page">
          <AppText variant="title">账单不存在</AppText>
          <AppText variant="caption" tone="muted" className="mt-2 text-center">
            这笔账单可能已经被删除了。
          </AppText>
          <Button
            label="返回"
            variant="secondary"
            className="mt-6"
            onPress={() => router.back()}
          />
        </View>
      </Screen>
    );
  }

  return <TransactionForm transaction={transaction} />;
}
```

- [ ] **Step 4: 注册路由**

在 `app/_layout.tsx` 的 `transaction/new` 屏幕之后追加：

```tsx
        <Stack.Screen
          name="transaction/edit"
          options={{ presentation: 'modal', title: '编辑账单' }}
        />
```

- [ ] **Step 5: 运行测试确认通过**

Run: `npm test -- __tests__/screens/edit-transaction.test.tsx`

Expected: PASS，7 个用例全部通过。

- [ ] **Step 6: 类型检查**

Run: `npm run typecheck`

Expected: 无错误。

- [ ] **Step 7: 提交**

```bash
git add app/transaction/edit.tsx app/_layout.tsx __tests__/screens/edit-transaction.test.tsx
git commit -m "feat: 新增编辑账单页面"
```

---

### Task 5: 首页点按进入编辑

**Files:**
- Modify: `components/TransactionItem.tsx`
- Modify: `app/(tabs)/index.tsx`
- Modify: `app/design-system.tsx`
- Test: `components/ui/__tests__/ui.test.tsx`
- Test: `__tests__/screens/home.test.tsx`

**Interfaces:**
- Consumes: 路由 `/transaction/edit`。
- Produces: `TransactionItem` 新签名 `{ transaction: Transaction; onPress: () => void; onLongPress: () => void }`；点按账单项跳转 `{ pathname: '/transaction/edit', params: { id: string } }`。

- [ ] **Step 1: 写失败测试**

在 `components/ui/__tests__/ui.test.tsx` 的 `describe('TransactionItem')` 中，给两个既有渲染补上 `onPress`，并追加点按测试。两处渲染改为：

```tsx
      <TransactionItem
        transaction={mockTransaction}
        onPress={jest.fn()}
        onLongPress={onLongPress}
      />
```

追加用例：

```tsx
  it('点按触发编辑回调', () => {
    const onPress = jest.fn();
    const onLongPress = jest.fn();
    const { getByRole } = render(
      <TransactionItem
        transaction={mockTransaction}
        onPress={onPress}
        onLongPress={onLongPress}
      />
    );

    fireEvent.press(getByRole('button'));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onLongPress).not.toHaveBeenCalled();
  });
```

在 `__tests__/screens/home.test.tsx` 的 `describe('HomeScreen')` 内追加：

```tsx
  it('点按账单进入编辑页并带上 id', async () => {
    (getTransactions as jest.Mock).mockResolvedValue([
      makeTransaction({ id: 7, amount: 100 }),
    ]);

    const { findByText, getByRole } = render(<HomeScreen />);

    await findByText('餐饮');
    fireEvent.press(getByRole('button', { name: /餐饮/ }));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/transaction/edit',
      params: { id: '7' },
    });
  });
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- components/ui/__tests__/ui.test.tsx __tests__/screens/home.test.tsx`

Expected: FAIL，点按用例未触发回调 / `mockPush` 未被调用。

- [ ] **Step 3: 更新账单项**

把 `components/TransactionItem.tsx` 改为：

```tsx
import { Pressable, View } from 'react-native';
import {
  AmountText,
  AppText,
} from '@/components/ui';
import type { Transaction } from '@/lib/db/schema';
import { resolveCategory } from '@/lib/constants/categories';
import { getCategoryTint, shadows } from '@/lib/theme';
import { formatDate } from '@/lib/utils';
import { useCategoryStore } from '@/stores/categories';

interface TransactionItemProps {
  transaction: Transaction;
  onPress: () => void;
  onLongPress: () => void;
}

export function TransactionItem({
  transaction,
  onPress,
  onLongPress,
}: TransactionItemProps) {
  const categories = useCategoryStore((state) => state.categories);
  const category = resolveCategory(
    categories,
    transaction.type,
    transaction.category
  );
  const isIncome = transaction.type === 'income';

  return (
    <Pressable
      className="mx-page mb-3 flex-row items-center rounded-lg border border-cream-200 bg-white p-4"
      style={({ pressed }) => [
        shadows.card,
        pressed ? { opacity: 0.88, transform: [{ scale: 0.99 }] } : null,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${category.label} ${isIncome ? '收入' : '支出'} ${transaction.amount} 元`}
      accessibilityHint="点按可编辑，长按可删除"
    >
      <View
        className="h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: getCategoryTint(category.tint) }}
      >
        <AppText className="text-lg">{category.emoji}</AppText>
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="body" className="font-semibold">
          {category.label}
        </AppText>
        <AppText
          variant="caption"
          tone="muted"
          className="mt-0.5"
          numberOfLines={1}
        >
          {transaction.description ? `${transaction.description} · ` : ''}
          {formatDate(transaction.date)}
        </AppText>
      </View>
      <AmountText
        amount={transaction.amount}
        type={isIncome ? 'income' : 'expense'}
        signed
      />
    </Pressable>
  );
}
```

- [ ] **Step 4: 首页接入跳转**

在 `app/(tabs)/index.tsx` 的 `renderItem` 中补上 `onPress`：

```tsx
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            onPress={() =>
              router.push({
                pathname: '/transaction/edit',
                params: { id: String(item.id) },
              })
            }
            onLongPress={() => handleDelete(item.id)}
          />
        )}
```

- [ ] **Step 5: 更新设计系统预览**

在 `app/design-system.tsx` 中把账单项预览改为：

```tsx
          <TransactionItem
            transaction={demoTransaction}
            onPress={() => {}}
            onLongPress={() => {}}
          />
```

- [ ] **Step 6: 运行测试确认通过**

Run: `npm test -- components/ui/__tests__/ui.test.tsx __tests__/screens/home.test.tsx`

Expected: PASS，账单项点按/长按与首页导航用例全部通过。

- [ ] **Step 7: 类型检查**

Run: `npm run typecheck`

Expected: 无错误。

- [ ] **Step 8: 提交**

```bash
git add components/TransactionItem.tsx app/\(tabs\)/index.tsx app/design-system.tsx components/ui/__tests__/ui.test.tsx __tests__/screens/home.test.tsx
git commit -m "feat: 支持点按账单进入编辑"
```

---

### Task 6: 设计文档与全量校验

**Files:**
- Modify: `DESIGN.md`

**Interfaces:**
- Consumes: 前五个任务的最终行为。
- Produces: 文档与实现一致。

- [ ] **Step 1: 更新业务组件表**

在 `DESIGN.md` 的业务组件表中，把 `TransactionItem` 一行改为：

```markdown
| `TransactionItem` | 分类 emoji 放在浅色圆形贴纸底；点按编辑、长按删除；必须有可访问标签 |
```

并在 `EmptyState` 一行之前补充：

```markdown
| `TransactionForm` | 新建与编辑账单共用表单；传入账单为编辑模式，日期不可修改；字段与校验和记一笔一致 |
```

- [ ] **Step 2: 新增编辑账单页面模式**

在 `DESIGN.md` 的「### 记一笔」小节之后、「### 分类」之前插入：

```markdown
### 编辑账单

- 路由：`/transaction/edit?id=<id>`，以 modal 呈现，标题「编辑账单」。
- 表单与「记一笔」同构，可修改收支类型、金额、分类、备注；账单日期保持原值。
- 切换收支类型后，分类自动回落到新类型的第一项。
- 保存后立即同步账单列表，保存中禁止重复提交。
- 找不到账单时显示「账单不存在」和返回按钮。
```

- [ ] **Step 3: 运行全量检查**

Run: `npm run ui:check`

Expected: UI 规则扫描、lint、typecheck、Jest 全部通过。

- [ ] **Step 4: 人工验证核心场景**

启动应用（Android 模拟器或 Web）：

```bash
npx expo start --android
```

验证：

1. 首页点按任意账单项，打开「编辑账单」弹窗，金额、类型、分类、备注已回填。
2. 修改金额与备注并保存，弹窗关闭，列表金额与备注立即更新。
3. 切换收入/支出后保存，列表金额颜色与正负号随之变化。
4. 长按账单项仍弹出删除确认，确认后列表移除该笔。

- [ ] **Step 5: 提交**

```bash
git add DESIGN.md
git commit -m "docs: 补充账单编辑设计说明"
```
