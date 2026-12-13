import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import NewTransactionScreen from '@/app/transaction/new';
import { addTransaction } from '@/lib/api/transactions';
import { loadCategories } from '@/lib/load-categories';
import type { Category } from '@/lib/db/schema';
import { useCategoryStore } from '@/stores/categories';
import { useTransactionStore } from '@/stores/transactions';

jest.mock('@/lib/api/transactions', () => ({
  addTransaction: jest.fn(),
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

const transportCategory: Category = {
  id: 'transport',
  type: 'expense',
  label: '交通',
  emoji: '🚌',
  tint: 'mint',
  sortOrder: 200,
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

beforeEach(() => {
  jest.clearAllMocks();
  alertSpy.mockClear();
  (useRouter as jest.Mock).mockReturnValue({
    push: mockPush,
    back: mockBack,
    replace: jest.fn(),
  });
  useTransactionStore.setState({ transactions: [] });
  useCategoryStore.setState({
    categories: [foodCategory, transportCategory, salaryCategory],
    isLoaded: true,
    isLoading: false,
    error: null,
  });
  (loadCategories as jest.Mock).mockResolvedValue(undefined);
  (addTransaction as jest.Mock).mockImplementation(async (data) => ({
    id: 1,
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
});

describe('NewTransactionScreen', () => {
  it('分类为空时展示提示，保存时提示缺少分类', async () => {
    useCategoryStore.setState({
      categories: [],
      isLoaded: true,
      isLoading: false,
      error: null,
    });

    const { findByText, getByRole } = render(<NewTransactionScreen />);

    expect(
      await findByText('暂时没有可用分类，去「分类」页添加一个吧')
    ).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '保存' }));

    expect(alertSpy).toHaveBeenCalledWith('缺少分类', '请先选择一个分类');
    expect(addTransaction).not.toHaveBeenCalled();
  });

  it('金额非法时提示且不保存', async () => {
    const { getByLabelText, getByRole, findByRole } = render(
      <NewTransactionScreen />
    );

    await findByRole('button', { name: '餐饮' });
    fireEvent.changeText(getByLabelText('金额'), 'abc');
    fireEvent.press(getByRole('button', { name: '保存' }));

    expect(alertSpy).toHaveBeenCalledWith(
      '金额无效',
      '请输入大于 0 的金额'
    );
    expect(addTransaction).not.toHaveBeenCalled();
  });

  it('正常保存后写入 store 并返回', async () => {
    const { getByLabelText, getByRole, findByRole } = render(
      <NewTransactionScreen />
    );

    await findByRole('button', { name: '餐饮' });
    fireEvent.changeText(getByLabelText('金额'), '12.50');
    fireEvent.changeText(getByLabelText('备注'), '  午餐  ');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(addTransaction).toHaveBeenCalledWith({
        amount: 12.5,
        type: 'expense',
        category: 'food',
        description: '午餐',
        date: expect.any(Date),
      })
    );
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(useTransactionStore.getState().transactions).toHaveLength(1);
  });

  it('切换收支类型后分类回落到该类型第一项', async () => {
    const { getByLabelText, getByRole, findByRole } = render(
      <NewTransactionScreen />
    );

    await findByRole('button', { name: '餐饮' });
    fireEvent.press(getByRole('button', { name: '收入' }));
    await waitFor(() =>
      expect(
        getByRole('button', { name: '工资' }).props.accessibilityState
      ).toMatchObject({ selected: true })
    );

    fireEvent.changeText(getByLabelText('金额'), '100');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(addTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'income',
          category: 'salary',
        })
      )
    );
  });

  it('保存返回空记录时提示失败', async () => {
    (addTransaction as jest.Mock).mockResolvedValue(undefined);

    const { getByLabelText, getByRole, findByRole } = render(
      <NewTransactionScreen />
    );

    await findByRole('button', { name: '餐饮' });
    fireEvent.changeText(getByLabelText('金额'), '10');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '未能写入账单')
    );
  });

  it('保存抛错时展示错误信息', async () => {
    (addTransaction as jest.Mock).mockRejectedValue(new Error('磁盘满了'));

    const { getByLabelText, getByRole, findByRole } = render(
      <NewTransactionScreen />
    );

    await findByRole('button', { name: '餐饮' });
    fireEvent.changeText(getByLabelText('金额'), '10');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '磁盘满了')
    );
  });

  it('保存抛非 Error 时使用兜底文案', async () => {
    (addTransaction as jest.Mock).mockRejectedValue('boom');

    const { getByLabelText, getByRole, findByRole } = render(
      <NewTransactionScreen />
    );

    await findByRole('button', { name: '餐饮' });
    fireEvent.changeText(getByLabelText('金额'), '10');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '请稍后重试')
    );
  });

  it('分类未加载时进入页面会触发加载', () => {
    useCategoryStore.setState({
      categories: [],
      isLoaded: false,
      isLoading: true,
      error: null,
    });

    const { getByText } = render(<NewTransactionScreen />);

    expect(getByText('正在加载分类…')).toBeTruthy();
    expect(loadCategories).toHaveBeenCalled();
  });
});
