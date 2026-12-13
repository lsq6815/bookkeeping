import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import CategoriesScreen from '@/app/(tabs)/categories';
import {
  deleteCategory,
  getCategoryUsageCount,
} from '@/lib/api/categories';
import {
  UNCATEGORIZED_ID,
} from '@/lib/constants/categories';
import type { Category, Transaction } from '@/lib/db/schema';
import { loadCategories } from '@/lib/load-categories';
import { useCategoryStore } from '@/stores/categories';
import { useTransactionStore } from '@/stores/transactions';

jest.mock('@/lib/api/categories', () => ({
  getCategoryUsageCount: jest.fn(),
  deleteCategory: jest.fn(),
}));

jest.mock('@/lib/load-categories', () => ({
  loadCategories: jest.fn(),
}));

const mockPush = jest.fn();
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

const foodTransaction: Transaction = {
  id: 1,
  amount: 100,
  type: 'expense',
  category: 'food',
  description: null,
  date: new Date(2026, 11, 13),
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

beforeEach(() => {
  jest.clearAllMocks();
  alertSpy.mockClear();
  (useRouter as jest.Mock).mockReturnValue({
    push: mockPush,
    back: jest.fn(),
    replace: jest.fn(),
  });
  (loadCategories as jest.Mock).mockResolvedValue(undefined);
  (getCategoryUsageCount as jest.Mock).mockResolvedValue(0);
  (deleteCategory as jest.Mock).mockResolvedValue({
    affectedTransactions: 0,
  });
  useCategoryStore.setState({
    categories: [foodCategory, systemCategory, salaryCategory],
    isLoaded: true,
    isLoading: false,
    error: null,
  });
  useTransactionStore.setState({ transactions: [foodTransaction] });
});

describe('CategoriesScreen', () => {
  it('展示当前类型分类并支持切换', () => {
    const { getByText, queryByText, getByRole } = render(
      <CategoriesScreen />
    );

    expect(getByText('餐饮')).toBeTruthy();
    expect(getByText('未分类')).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '收入' }));

    expect(getByText('工资')).toBeTruthy();
    expect(queryByText('餐饮')).toBeNull();
  });

  it('删除有引用的分类时提示账单数并同步两个 store', async () => {
    (getCategoryUsageCount as jest.Mock).mockResolvedValue(2);
    (deleteCategory as jest.Mock).mockResolvedValue({
      affectedTransactions: 2,
    });

    const { getByRole, getAllByRole, findByText } = render(
      <CategoriesScreen />
    );

    fireEvent.press(getByRole('button', { name: '删除餐饮分类' }));

    expect(
      await findByText('有 2 笔账单属于这个分类，删除后它们会归入「未分类」。')
    ).toBeTruthy();
    const dialogButtons = getAllByRole('button', { name: '删除' });
    fireEvent.press(dialogButtons[dialogButtons.length - 1]);

    await waitFor(() =>
      expect(deleteCategory).toHaveBeenCalledWith('expense', 'food')
    );
    await waitFor(() =>
      expect(
        useCategoryStore
          .getState()
          .categories.some((category) => category.id === 'food')
      ).toBe(false)
    );
    expect(useTransactionStore.getState().transactions[0].category).toBe(
      UNCATEGORIZED_ID
    );
  });

  it('删除无引用的分类时展示不可恢复提示', async () => {
    const { getByRole, getAllByRole, findByText } = render(
      <CategoriesScreen />
    );

    fireEvent.press(getByRole('button', { name: '删除餐饮分类' }));

    expect(await findByText('删除后无法恢复。')).toBeTruthy();
    const dialogButtons = getAllByRole('button', { name: '删除' });
    fireEvent.press(dialogButtons[dialogButtons.length - 1]);

    await waitFor(() =>
      expect(deleteCategory).toHaveBeenCalledWith('expense', 'food')
    );
  });

  it('查询引用数失败时提示无法删除', async () => {
    (getCategoryUsageCount as jest.Mock).mockRejectedValue(
      new Error('查询失败')
    );

    const { getByRole } = render(<CategoriesScreen />);

    fireEvent.press(getByRole('button', { name: '删除餐饮分类' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('无法删除', '查询失败')
    );
    expect(deleteCategory).not.toHaveBeenCalled();
  });

  it('删除失败时提示并保留分类', async () => {
    (deleteCategory as jest.Mock).mockRejectedValue(
      new Error('数据库锁住了')
    );

    const { getByRole, getAllByRole, findByText } = render(
      <CategoriesScreen />
    );

    fireEvent.press(getByRole('button', { name: '删除餐饮分类' }));
    await findByText('删除后无法恢复。');
    const dialogButtons = getAllByRole('button', { name: '删除' });
    fireEvent.press(dialogButtons[dialogButtons.length - 1]);

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('删除失败', '数据库锁住了')
    );
    expect(
      useCategoryStore
        .getState()
        .categories.some((category) => category.id === 'food')
    ).toBe(true);
  });

  it('加载失败时展示错误卡片并可重试', () => {
    useCategoryStore.setState({
      isLoaded: true,
      error: '数据库开小差',
    });

    const { getByText, getByRole } = render(<CategoriesScreen />);

    expect(getByText('分类加载失败：数据库开小差')).toBeTruthy();
    (loadCategories as jest.Mock).mockClear();
    fireEvent.press(getByRole('button', { name: '重试' }));

    expect(loadCategories).toHaveBeenCalledTimes(1);
  });

  it('首次加载时展示加载提示', () => {
    useCategoryStore.setState({
      isLoaded: false,
      isLoading: true,
    });

    const { getByText } = render(<CategoriesScreen />);

    expect(getByText('正在加载分类…')).toBeTruthy();
  });

  it('新建分类与编辑分类会跳转到编辑页', () => {
    const { getByRole } = render(<CategoriesScreen />);

    fireEvent.press(getByRole('button', { name: '新建分类' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/category/edit',
      params: { type: 'expense' },
    });

    fireEvent.press(getByRole('button', { name: '编辑餐饮分类' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/category/edit',
      params: { type: 'expense', id: 'food' },
    });
  });
});
