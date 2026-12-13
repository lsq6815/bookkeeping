import { fireEvent, render } from '@testing-library/react-native';
import { AmountText } from '../AmountText';
import { Button } from '../Button';
import { Chip } from '../Chip';
import { Input } from '../Input';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionItem } from '@/components/TransactionItem';
import { EmptyState } from '@/components/EmptyState';
import type { Transaction } from '@/lib/db/schema';

const mockTransaction: Transaction = {
  id: 1,
  amount: 28.5,
  type: 'expense',
  category: 'food',
  description: '草莓奶油可颂',
  date: new Date(2026, 11, 13),
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

describe('Button', () => {
  it('点击时触发 onPress', () => {
    const onPress = jest.fn();
    const { getByRole } = render(<Button label="保存" onPress={onPress} />);

    fireEvent.press(getByRole('button'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('禁用时不触发 onPress', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <Button label="保存" disabled onPress={onPress} />
    );

    const button = getByRole('button');
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });

    fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
  });

  it('加载态标记 busy 且不可点击', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <Button label="保存" loading onPress={onPress} />
    );

    const button = getByRole('button');
    expect(button.props.accessibilityState).toMatchObject({
      busy: true,
      disabled: true,
    });

    fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Chip', () => {
  it('暴露选中状态并响应点击', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <Chip label="餐饮" emoji="🍜" selected onPress={onPress} />
    );

    const chip = getByRole('button');
    expect(chip.props.accessibilityState).toMatchObject({ selected: true });

    fireEvent.press(chip);

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('AmountText', () => {
  it('支出带负号与两位小数', () => {
    const { getByText } = render(
      <AmountText amount={12.5} type="expense" signed />
    );

    expect(getByText('-¥12.50')).toBeTruthy();
  });

  it('收入带正号', () => {
    const { getByText } = render(
      <AmountText amount={3200} type="income" signed />
    );

    expect(getByText('+¥3200.00')).toBeTruthy();
  });

  it('中性金额不带符号', () => {
    const { getByText } = render(<AmountText amount={0} type="neutral" />);

    expect(getByText('¥0.00')).toBeTruthy();
  });
});

describe('Input', () => {
  it('支持可访问标签与占位符', () => {
    const { getByLabelText, getByPlaceholderText } = render(
      <Input accessibilityLabel="金额" placeholder="0.00" />
    );

    expect(getByLabelText('金额')).toBeTruthy();
    expect(getByPlaceholderText('0.00')).toBeTruthy();
  });
});

describe('SummaryCard', () => {
  it('展示本月支出与收入', () => {
    const { getByText } = render(
      <SummaryCard income={3200} expense={1280.5} />
    );

    expect(getByText('本月支出')).toBeTruthy();
    expect(getByText('¥1280.50')).toBeTruthy();
    expect(getByText('收入')).toBeTruthy();
    expect(getByText('¥3200.00')).toBeTruthy();
  });
});

describe('TransactionItem', () => {
  it('展示分类、金额与可访问标签', () => {
    const onLongPress = jest.fn();
    const { getByText, getByRole } = render(
      <TransactionItem
        transaction={mockTransaction}
        onLongPress={onLongPress}
      />
    );

    expect(getByText('餐饮')).toBeTruthy();
    expect(getByText('-¥28.50')).toBeTruthy();
    expect(getByRole('button').props.accessibilityLabel).toContain('餐饮');
  });

  it('长按触发删除回调', () => {
    const onLongPress = jest.fn();
    const { getByRole } = render(
      <TransactionItem
        transaction={mockTransaction}
        onLongPress={onLongPress}
      />
    );

    fireEvent(getByRole('button'), 'longPress');

    expect(onLongPress).toHaveBeenCalledTimes(1);
  });
});

describe('EmptyState', () => {
  it('展示空状态文案并响应主按钮', () => {
    const onPress = jest.fn();
    const { getByText, getByRole } = render(<EmptyState onPress={onPress} />);

    expect(getByText('还没有账单')).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '记一笔' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
