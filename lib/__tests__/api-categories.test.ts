jest.mock('@/lib/db', () => require('@/lib/test-support/fake-db'));

import {
  addCategory,
  deleteCategory,
  getCategories,
  getCategoryUsageCount,
  updateCategory,
} from '@/lib/api/categories';
import {
  DEFAULT_CATEGORY_EMOJI,
  DEFAULT_CATEGORY_TINT,
  UNCATEGORIZED_ID,
} from '@/lib/constants/categories';
import type { Category, CategoryTint } from '@/lib/db/schema';
import {
  getCalls,
  getInsertedValues,
  getUpdatedValues,
  queueSelect,
  resetFakeDb,
} from '@/lib/test-support/fake-db';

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

const systemCategory: Category = {
  id: UNCATEGORIZED_ID,
  type: 'expense',
  label: '未分类',
  emoji: '📝',
  tint: 'cream',
  sortOrder: 9999,
  isSystem: true,
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

beforeEach(() => {
  resetFakeDb();
});

describe('categories API', () => {
  it('getCategories 返回全部分类', async () => {
    queueSelect({ all: [foodCategory, systemCategory] });

    await expect(getCategories()).resolves.toEqual([
      foodCategory,
      systemCategory,
    ]);
  });

  it('getCategoryUsageCount 返回引用数', async () => {
    queueSelect({ get: { value: 4 } });

    await expect(getCategoryUsageCount('expense', 'food')).resolves.toBe(4);
  });

  it('getCategoryUsageCount 没有记录时返回 0', async () => {
    queueSelect({ get: undefined });

    await expect(getCategoryUsageCount('expense', 'food')).resolves.toBe(0);
  });

  it('addCategory 使用最大排序值加 10 并补默认值', async () => {
    queueSelect({ get: { value: 40 } });

    const result = await addCategory({
      type: 'expense',
      label: '  咖啡  ',
      emoji: '',
      tint: '' as CategoryTint,
    });

    expect(result).toMatchObject({
      type: 'expense',
      label: '咖啡',
      emoji: DEFAULT_CATEGORY_EMOJI,
      tint: DEFAULT_CATEGORY_TINT,
      sortOrder: 50,
    });
    expect(result?.id).toMatch(/^custom-[a-z0-9]+-[a-z0-9]+$/);
    expect(getInsertedValues()).toEqual([
      expect.objectContaining({
        label: '咖啡',
        emoji: DEFAULT_CATEGORY_EMOJI,
        tint: DEFAULT_CATEGORY_TINT,
        sortOrder: 50,
      }),
    ]);
  });

  it('addCategory 没有已有分类时从 10 开始排序', async () => {
    queueSelect({ get: undefined });

    const result = await addCategory({
      type: 'income',
      label: '奖金',
      emoji: '💰',
      tint: 'butter',
    });

    expect(result).toMatchObject({ sortOrder: 10 });
  });

  it('updateCategory 更新名称、emoji 与底色', async () => {
    queueSelect({ get: foodCategory });

    const result = await updateCategory('expense', 'food', {
      label: '  吃喝  ',
      emoji: '',
      tint: '' as CategoryTint,
    });

    expect(result).toMatchObject({
      ...foodCategory,
      label: '吃喝',
      emoji: DEFAULT_CATEGORY_EMOJI,
      tint: DEFAULT_CATEGORY_TINT,
      updatedAt: expect.any(Date),
    });
    expect(getUpdatedValues()).toEqual([
      expect.objectContaining({
        label: '吃喝',
        emoji: DEFAULT_CATEGORY_EMOJI,
        tint: DEFAULT_CATEGORY_TINT,
      }),
    ]);
  });

  it('updateCategory 对不存在的分类抛错', async () => {
    queueSelect({ get: undefined });

    await expect(
      updateCategory('expense', 'missing', {
        label: '新名字',
        emoji: '🍰',
        tint: 'berry',
      })
    ).rejects.toThrow('分类不存在');
  });

  it('updateCategory 拒绝修改系统分类', async () => {
    queueSelect({ get: systemCategory });

    await expect(
      updateCategory('expense', UNCATEGORIZED_ID, {
        label: '新名字',
        emoji: '🍰',
        tint: 'berry',
      })
    ).rejects.toThrow('不能编辑');
  });

  it('deleteCategory 有引用时先改账单再删除分类', async () => {
    queueSelect({ get: foodCategory });
    queueSelect({ get: { value: 3 } });

    await expect(deleteCategory('expense', 'food')).resolves.toEqual({
      affectedTransactions: 3,
    });

    expect(getUpdatedValues()).toEqual([
      expect.objectContaining({ category: UNCATEGORIZED_ID }),
    ]);
    expect(getCalls()).toEqual(['update', 'delete']);
  });

  it('deleteCategory 没有引用时只删除分类', async () => {
    queueSelect({ get: foodCategory });
    queueSelect({ get: { value: 0 } });

    await expect(deleteCategory('expense', 'food')).resolves.toEqual({
      affectedTransactions: 0,
    });

    expect(getUpdatedValues()).toEqual([]);
    expect(getCalls()).toEqual(['delete']);
  });

  it('deleteCategory 对不存在的分类抛错', async () => {
    queueSelect({ get: undefined });

    await expect(deleteCategory('expense', 'missing')).rejects.toThrow(
      '分类不存在'
    );
    expect(getCalls()).toEqual([]);
  });

  it('deleteCategory 拒绝删除系统分类', async () => {
    queueSelect({ get: systemCategory });

    await expect(
      deleteCategory('expense', UNCATEGORIZED_ID)
    ).rejects.toThrow('不能删除');
    expect(getCalls()).toEqual([]);
  });
});
