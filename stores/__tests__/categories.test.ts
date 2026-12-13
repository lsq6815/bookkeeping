import type { Category } from '@/lib/db/schema';
import { useCategoryStore } from '@/stores/categories';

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

describe('useCategoryStore', () => {
  beforeEach(() => {
    useCategoryStore.setState({
      categories: [],
      isLoaded: false,
      isLoading: false,
      error: null,
    });
  });

  it('setCategories 按类型和排序写入并标记完成', () => {
    useCategoryStore
      .getState()
      .setCategories([salaryCategory, foodCategory]);

    const state = useCategoryStore.getState();
    expect(state.categories).toEqual([foodCategory, salaryCategory]);
    expect(state.isLoaded).toBe(true);
    expect(state.error).toBeNull();
  });

  it('upsertCategory 在末尾追加新分类', () => {
    useCategoryStore.getState().setCategories([foodCategory]);
    useCategoryStore.getState().upsertCategory(salaryCategory);

    expect(useCategoryStore.getState().categories).toEqual([
      foodCategory,
      salaryCategory,
    ]);
  });

  it('upsertCategory 按类型和 id 替换已有分类', () => {
    useCategoryStore.getState().setCategories([foodCategory]);
    useCategoryStore
      .getState()
      .upsertCategory({ ...foodCategory, label: '吃喝', emoji: '🍰' });

    expect(useCategoryStore.getState().categories).toEqual([
      { ...foodCategory, label: '吃喝', emoji: '🍰' },
    ]);
  });

  it('removeCategory 只删除匹配的类型和 id', () => {
    useCategoryStore
      .getState()
      .setCategories([foodCategory, salaryCategory]);

    useCategoryStore.getState().removeCategory('expense', 'food');

    expect(useCategoryStore.getState().categories).toEqual([salaryCategory]);
  });
});
