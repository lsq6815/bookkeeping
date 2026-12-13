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

    expect(getByLabelText('金额').props.value).toBe('28.50');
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
