import {
  fireEvent,
  render,
  userEvent,
  waitFor,
} from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import HomeScreen, { greetingForHour } from '@/app/(tabs)/index';
import { deleteTransaction, getTransactions } from '@/lib/api/transactions';
import type { Category, Transaction } from '@/lib/db/schema';
import { useCategoryStore } from '@/stores/categories';
import { useTransactionStore } from '@/stores/transactions';

jest.mock('@/lib/api/transactions', () => ({
  getTransactions: jest.fn(),
  deleteTransaction: jest.fn(),
  addTransaction: jest.fn(),
}));

const mockPush = jest.fn();
const mockBack = jest.fn();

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

function makeTransaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: 1,
    amount: 100,
    type: 'expense',
    category: 'food',
    description: null,
    date: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  (useRouter as jest.Mock).mockReturnValue({
    push: mockPush,
    back: mockBack,
    replace: jest.fn(),
  });
  useTransactionStore.setState({ transactions: [] });
  useCategoryStore.setState({
    categories: [foodCategory, salaryCategory],
    isLoaded: true,
    isLoading: false,
    error: null,
  });
  (deleteTransaction as jest.Mock).mockResolvedValue({ changes: 1 });
});

describe('HomeScreen', () => {
  it('加载中展示提示，完成后展示空状态', async () => {
    (getTransactions as jest.Mock).mockResolvedValue([]);

    const { getByText, findAllByText } = render(<HomeScreen />);

    expect(getByText('正在翻开小账本…')).toBeTruthy();
    expect(await findAllByText('还没有账单')).toHaveLength(1);
  });

  it('空状态按钮和悬浮按钮都跳转到记一笔', async () => {
    (getTransactions as jest.Mock).mockResolvedValue([]);

    const { findByText, getAllByRole } = render(<HomeScreen />);

    await findByText('还没有账单');
    const buttons = getAllByRole('button', { name: '记一笔' });
    fireEvent.press(buttons[0]);
    fireEvent.press(buttons[1]);

    expect(mockPush).toHaveBeenCalledTimes(2);
    expect(mockPush).toHaveBeenCalledWith('/transaction/new');
  });

  it('展示账单列表、分类与本月汇总', async () => {
    (getTransactions as jest.Mock).mockResolvedValue([
      makeTransaction({ id: 1, amount: 100 }),
      makeTransaction({
        id: 2,
        amount: 3000,
        type: 'income',
        category: 'salary',
      }),
    ]);

    const { findByText, getByText } = render(<HomeScreen />);

    expect(await findByText('餐饮')).toBeTruthy();
    expect(getByText('工资')).toBeTruthy();
    expect(getByText('¥100.00')).toBeTruthy();
    expect(getByText('¥3000.00')).toBeTruthy();
    expect(getByText('-¥100.00')).toBeTruthy();
    expect(getByText('+¥3000.00')).toBeTruthy();
  });

  it('长按账单确认后删除并同步 store', async () => {
    (getTransactions as jest.Mock).mockResolvedValue([
      makeTransaction({ id: 1, amount: 100 }),
    ]);

    const { findByText, getByText, getByRole } = render(<HomeScreen />);

    await findByText('餐饮');
    fireEvent(getByRole('button', { name: /餐饮/ }), 'longPress');

    expect(mockPush).not.toHaveBeenCalled();
    expect(getByText('删除这笔账单？')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: '删除' }));

    await waitFor(() =>
      expect(deleteTransaction).toHaveBeenCalledWith(1)
    );
    await waitFor(() =>
      expect(useTransactionStore.getState().transactions).toEqual([])
    );
  });

  it('点按账单进入编辑页并带上 id', async () => {
    (getTransactions as jest.Mock).mockResolvedValue([
      makeTransaction({ id: 7, amount: 100 }),
    ]);

    const { findByText, getByRole } = render(<HomeScreen />);

    await findByText('餐饮');
    await userEvent.press(getByRole('button', { name: /餐饮/ }));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/transaction/edit',
      params: { id: '7' },
    });
  });

  it('加载失败时弹出错误提示', async () => {
    (getTransactions as jest.Mock).mockRejectedValue(
      new Error('数据库开小差')
    );

    render(<HomeScreen />);

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        '加载失败',
        '数据库开小差'
      )
    );
  });

  it('加载失败且错误不是 Error 时使用兜底文案', async () => {
    (getTransactions as jest.Mock).mockRejectedValue('boom');

    render(<HomeScreen />);

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith('加载失败', '请稍后重试')
    );
  });
});

describe('greetingForHour', () => {
  it.each([
    [0, '夜深了'],
    [5, '夜深了'],
    [6, '早上好'],
    [10, '早上好'],
    [11, '中午好'],
    [13, '中午好'],
    [14, '下午好'],
    [17, '下午好'],
    [18, '晚上好'],
    [23, '晚上好'],
  ])('%i 点返回 %s', (hour, expected) => {
    expect(greetingForHour(hour)).toBe(expected);
  });
});
