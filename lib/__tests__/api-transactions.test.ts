jest.mock('@/lib/db', () => require('@/lib/test-support/fake-db'));

import {
  addTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from '@/lib/api/transactions';
import type { Transaction } from '@/lib/db/schema';
import {
  getCalls,
  getInsertedValues,
  getUpdatedValues,
  queueSelect,
  resetFakeDb,
} from '@/lib/test-support/fake-db';

const transaction: Transaction = {
  id: 1,
  amount: 28.5,
  type: 'expense',
  category: 'food',
  description: '草莓奶油可颂',
  date: new Date(2026, 11, 13),
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

beforeEach(() => {
  resetFakeDb();
});

describe('transactions API', () => {
  it('getTransactions 返回查询结果', async () => {
    queueSelect({ all: [transaction] });

    await expect(getTransactions()).resolves.toEqual([transaction]);
  });

  it('addTransaction 写入并返回记录', async () => {
    const input = {
      amount: 12.5,
      type: 'expense' as const,
      category: 'food',
      description: null,
      date: new Date(2026, 11, 13),
    };

    await expect(addTransaction(input)).resolves.toEqual(input);
    expect(getInsertedValues()).toEqual([input]);
    expect(getCalls()).toContain('insert');
  });

  it('deleteTransaction 调用删除', async () => {
    await expect(deleteTransaction(1)).resolves.toEqual({ changes: 1 });
    expect(getCalls()).toContain('delete');
  });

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
});
