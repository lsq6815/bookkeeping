import { getCategories } from '@/lib/api/categories';
import type { Category } from '@/lib/db/schema';
import { loadCategories } from '@/lib/load-categories';
import { useCategoryStore } from '@/stores/categories';

jest.mock('@/lib/api/categories', () => ({
  getCategories: jest.fn(),
}));

const mockedGetCategories = getCategories as jest.MockedFunction<
  typeof getCategories
>;

const category: Category = {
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

beforeEach(() => {
  mockedGetCategories.mockReset();
  useCategoryStore.setState({
    categories: [],
    isLoaded: false,
    isLoading: false,
    error: null,
  });
});

describe('loadCategories', () => {
  it('加载成功后写入分类并标记完成', async () => {
    mockedGetCategories.mockResolvedValue([category]);

    await loadCategories();

    expect(useCategoryStore.getState().categories).toEqual([category]);
    expect(useCategoryStore.getState().isLoaded).toBe(true);
    expect(useCategoryStore.getState().isLoading).toBe(false);
    expect(useCategoryStore.getState().error).toBeNull();
  });

  it('加载失败时记录错误且不标记完成', async () => {
    mockedGetCategories.mockRejectedValue(new Error('数据库开小差'));

    await loadCategories();

    expect(useCategoryStore.getState().categories).toEqual([]);
    expect(useCategoryStore.getState().isLoaded).toBe(false);
    expect(useCategoryStore.getState().isLoading).toBe(false);
    expect(useCategoryStore.getState().error).toBe('数据库开小差');
  });

  it('正在加载时不会重复请求', async () => {
    useCategoryStore.setState({ isLoading: true });

    await loadCategories();

    expect(mockedGetCategories).not.toHaveBeenCalled();
  });

  it('非 Error 拒绝时使用兜底错误文案', async () => {
    mockedGetCategories.mockRejectedValue('boom');

    await loadCategories();

    expect(useCategoryStore.getState().error).toBe('分类加载失败');
  });
});
