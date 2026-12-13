import { fireEvent, render } from '@testing-library/react-native';
import DesignSystemScreen from '@/app/design-system';

describe('DesignSystemScreen', () => {
  it('展示全部必填区块', () => {
    const { getByText } = render(<DesignSystemScreen />);

    [
      '色板',
      '字号',
      '圆角',
      '阴影',
      '按钮',
      '分类标签',
      '分段控件',
      'emoji 选择',
      '贴纸底色',
      '分类条目',
      '手帐贴纸',
      '卡片表面',
      '金额',
      '输入框',
      '汇总卡片',
      '账单条目',
      '确认弹窗',
      '空状态',
    ].forEach((title) => {
      expect(getByText(title)).toBeTruthy();
    });
  });

  it('可以打开删除确认弹窗', () => {
    const { getByRole, getByText } = render(<DesignSystemScreen />);

    fireEvent.press(getByRole('button', { name: '打开删除确认' }));

    expect(getByText('删除这笔账单？')).toBeTruthy();
    expect(getByText('删除后无法恢复，确定要和它说再见吗？')).toBeTruthy();
  });

  it('确认弹窗的取消与确认都会关闭弹窗', () => {
    const { getByRole, getAllByRole, queryByText } = render(
      <DesignSystemScreen />
    );

    fireEvent.press(getByRole('button', { name: '打开删除确认' }));
    fireEvent.press(getByRole('button', { name: '再想想' }));
    expect(queryByText('删除这笔账单？')).toBeNull();

    fireEvent.press(getByRole('button', { name: '打开删除确认' }));
    const deleteButtons = getAllByRole('button', { name: '删除' });
    fireEvent.press(deleteButtons[deleteButtons.length - 1]);
    expect(queryByText('删除这笔账单？')).toBeNull();
  });

  it('分段控件、emoji 与底色选择会更新选中态', () => {
    const { getByRole } = render(<DesignSystemScreen />);

    fireEvent.press(getByRole('button', { name: '收入' }));
    expect(
      getByRole('button', { name: '收入' }).props.accessibilityState
    ).toMatchObject({ selected: true });

    fireEvent.press(getByRole('button', { name: '表情 🚌' }));
    expect(
      getByRole('button', { name: '表情 🚌' }).props.accessibilityState
    ).toMatchObject({ selected: true });

    fireEvent.press(getByRole('button', { name: '贴纸底色 薄荷' }));
    expect(
      getByRole('button', { name: '贴纸底色 薄荷' }).props.accessibilityState
    ).toMatchObject({ selected: true });
  });
});
