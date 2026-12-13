import type { Category } from '@/lib/db/schema';
import {
  createCategoryId,
  resolveCategory,
  UNCATEGORIZED_ID,
} from '@/lib/constants/categories';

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

describe('resolveCategory', () => {
  it('按收支类型和 id 命中分类', () => {
    expect(resolveCategory([foodCategory], 'expense', 'food')).toMatchObject({
      id: 'food',
      label: '餐饮',
      emoji: '🍜',
      tint: 'peach',
    });
  });

  it('同 id 但不同收支类型时回退未分类', () => {
    expect(resolveCategory([foodCategory], 'income', 'food')).toMatchObject({
      id: UNCATEGORIZED_ID,
      label: '未分类',
    });
  });

  it('未知分类 id 回退未分类', () => {
    expect(
      resolveCategory([foodCategory], 'expense', 'missing')
    ).toMatchObject({
      id: UNCATEGORIZED_ID,
      label: '未分类',
      isSystem: true,
    });
  });
});

describe('createCategoryId', () => {
  it('生成 custom 前缀的 id', () => {
    expect(createCategoryId()).toMatch(/^custom-[a-z0-9]+-[a-z0-9]+$/);
  });

  it('连续生成的 id 不重复', () => {
    expect(createCategoryId()).not.toBe(createCategoryId());
  });
});
