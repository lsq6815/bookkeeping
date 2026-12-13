import type { Transaction } from '@/lib/db/schema';
import {
  formatAmount,
  formatCurrency,
  formatDate,
  getMonthlyTotals,
  parseAmount,
} from '@/lib/utils';

function makeTransaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: 1,
    amount: 100,
    type: 'expense',
    category: 'food',
    description: null,
    date: new Date(2026, 4, 10),
    createdAt: new Date(2026, 4, 10),
    updatedAt: new Date(2026, 4, 10),
    ...overrides,
  };
}

describe('parseAmount', () => {
  it('接受合法金额并保留两位小数', () => {
    expect(parseAmount('12')).toBe(12);
    expect(parseAmount('12.5')).toBe(12.5);
    expect(parseAmount('12.345')).toBe(12.35);
  });

  it('拒绝空值和非法输入', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('   ')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('Infinity')).toBeNull();
  });

  it('拒绝零和负数', () => {
    expect(parseAmount('0')).toBeNull();
    expect(parseAmount('-5')).toBeNull();
  });
});

describe('formatAmount', () => {
  it('固定两位小数且不带货币符号', () => {
    expect(formatAmount(12)).toBe('12.00');
    expect(formatAmount(12.5)).toBe('12.50');
    expect(formatAmount(1234.567)).toBe('1234.57');
  });

  it('负金额只保留数值', () => {
    expect(formatAmount(-8)).toBe('8.00');
  });
});

describe('formatCurrency', () => {
  it('固定两位小数并添加货币符号', () => {
    expect(formatCurrency(12)).toBe('¥12.00');
    expect(formatCurrency(12.5)).toBe('¥12.50');
    expect(formatCurrency(1234.567)).toBe('¥1234.57');
  });

  it('负数保留负号', () => {
    expect(formatCurrency(-8)).toBe('-¥8.00');
  });
});

describe('formatDate', () => {
  it('输出中文月日', () => {
    expect(formatDate(new Date(2026, 4, 19))).toBe('5月19日');
    expect(formatDate(new Date(2026, 11, 1))).toBe('12月1日');
  });
});

describe('getMonthlyTotals', () => {
  const now = new Date(2026, 4, 15);

  it('只统计本月并分别汇总收入与支出', () => {
    const totals = getMonthlyTotals(
      [
        makeTransaction({ id: 1, amount: 100, type: 'expense' }),
        makeTransaction({ id: 2, amount: 200.5, type: 'expense' }),
        makeTransaction({ id: 3, amount: 3000, type: 'income' }),
      ],
      now
    );

    expect(totals).toEqual({ income: 3000, expense: 300.5 });
  });

  it('忽略跨月记录', () => {
    const totals = getMonthlyTotals(
      [
        makeTransaction({ id: 1, amount: 100, date: new Date(2026, 3, 30) }),
        makeTransaction({ id: 2, amount: 200, date: new Date(2026, 5, 1) }),
        makeTransaction({ id: 3, amount: 50, date: new Date(2026, 4, 1) }),
      ],
      now
    );

    expect(totals).toEqual({ income: 0, expense: 50 });
  });

  it('没有本月记录时返回零', () => {
    expect(getMonthlyTotals([], now)).toEqual({ income: 0, expense: 0 });
  });
});
