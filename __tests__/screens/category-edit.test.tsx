import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import CategoryEditScreen from '@/app/category/edit';
import {
  addCategory,
  updateCategory,
} from '@/lib/api/categories';
import {
  DEFAULT_CATEGORY_EMOJI,
  DEFAULT_CATEGORY_TINT,
  UNCATEGORIZED_ID,
} from '@/lib/constants/categories';
import type { Category } from '@/lib/db/schema';
import { useCategoryStore } from '@/stores/categories';

jest.mock('@/lib/api/categories', () => ({
  addCategory: jest.fn(),
  updateCategory: jest.fn(),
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
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
  (addCategory as jest.Mock).mockImplementation(async (input) => ({
    id: 'custom-test',
    ...input,
    sortOrder: 100,
    isSystem: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
  (updateCategory as jest.Mock).mockImplementation(
    async (_type, _id, patch) => ({
      ...foodCategory,
      ...patch,
      updatedAt: new Date(),
    })
  );
  useCategoryStore.setState({
    categories: [foodCategory, systemCategory, salaryCategory],
    isLoaded: true,
    isLoading: false,
    error: null,
  });
});

describe('CategoryEditScreen 新建', () => {
  it('名称为空时展示校验提示', () => {
    const { getByLabelText, getByText } = render(<CategoryEditScreen />);

    fireEvent(getByLabelText('分类名称'), 'blur');

    expect(getByText('请输入分类名称')).toBeTruthy();
    expect(addCategory).not.toHaveBeenCalled();
  });

  it('同类型重名时展示校验提示', () => {
    const { getByLabelText, getByText } = render(<CategoryEditScreen />);

    fireEvent.changeText(getByLabelText('分类名称'), '餐饮');

    expect(getByText('这个分类已经有同名分类了')).toBeTruthy();
  });

  it('名称超过 8 个字时展示校验提示', () => {
    const { getByLabelText, getByText } = render(<CategoryEditScreen />);

    fireEvent.changeText(
      getByLabelText('分类名称'),
      '一二三四五六七八九'
    );

    expect(getByText('名称最多 8 个字')).toBeTruthy();
  });

  it('保存新分类后写入 store 并返回', async () => {
    const { getByLabelText, getByRole } = render(<CategoryEditScreen />);

    fireEvent.changeText(getByLabelText('分类名称'), '咖啡');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(addCategory).toHaveBeenCalledWith({
        type: 'expense',
        label: '咖啡',
        emoji: DEFAULT_CATEGORY_EMOJI,
        tint: DEFAULT_CATEGORY_TINT,
      })
    );
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(
      useCategoryStore
        .getState()
        .categories.some((category) => category.label === '咖啡')
    ).toBe(true);
  });

  it('切换收入类型后按收入保存', async () => {
    const { getByLabelText, getByRole } = render(<CategoryEditScreen />);

    fireEvent.press(getByRole('button', { name: '收入' }));
    fireEvent.changeText(getByLabelText('分类名称'), '奖金');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(addCategory).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'income', label: '奖金' })
      )
    );
  });

  it('保存失败时弹出错误提示', async () => {
    (addCategory as jest.Mock).mockRejectedValue(new Error('磁盘满了'));

    const { getByLabelText, getByRole } = render(<CategoryEditScreen />);

    fireEvent.changeText(getByLabelText('分类名称'), '咖啡');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '磁盘满了')
    );
  });

  it('保存返回空记录时提示失败', async () => {
    (addCategory as jest.Mock).mockResolvedValue(undefined);

    const { getByLabelText, getByRole } = render(<CategoryEditScreen />);

    fireEvent.changeText(getByLabelText('分类名称'), '咖啡');
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '未能保存分类')
    );
  });
});

describe('CategoryEditScreen 编辑', () => {
  beforeEach(() => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({
      type: 'expense',
      id: 'food',
    });
  });

  it('回填已有分类并在保存时调用更新', async () => {
    const { getByLabelText, getByRole } = render(<CategoryEditScreen />);

    await waitFor(() =>
      expect(getByLabelText('分类名称').props.value).toBe('餐饮')
    );
    expect(
      getByRole('button', { name: '表情 🍜' }).props.accessibilityState
    ).toMatchObject({ selected: true });
    expect(
      getByRole('button', { name: '贴纸底色 蜜桃' }).props.accessibilityState
    ).toMatchObject({ selected: true });

    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(updateCategory).toHaveBeenCalledWith('expense', 'food', {
        label: '餐饮',
        emoji: '🍜',
        tint: 'peach',
      })
    );
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
  });

  it('分类不存在时展示提示', () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({
      type: 'expense',
      id: 'missing',
    });

    const { getByText, getByRole } = render(<CategoryEditScreen />);

    expect(getByText('分类不存在')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: '返回' }));

    expect(mockBack).toHaveBeenCalled();
  });

  it('系统分类不可编辑', () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({
      type: 'expense',
      id: UNCATEGORIZED_ID,
    });

    const { getByText, queryByRole } = render(<CategoryEditScreen />);

    expect(getByText('系统分类不可编辑')).toBeTruthy();
    expect(queryByRole('button', { name: '保存' })).toBeNull();
  });

  it('分类尚未加载时展示加载提示', () => {
    useCategoryStore.setState({ isLoaded: false });

    const { getByText } = render(<CategoryEditScreen />);

    expect(getByText('正在加载分类…')).toBeTruthy();
  });

  it('更新失败时弹出错误提示', async () => {
    (updateCategory as jest.Mock).mockRejectedValue(new Error('更新失败'));

    const { getByRole } = render(<CategoryEditScreen />);

    await waitFor(() =>
      expect(getByRole('button', { name: '保存' })).toBeTruthy()
    );
    fireEvent.press(getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('保存失败', '更新失败')
    );
  });
});
