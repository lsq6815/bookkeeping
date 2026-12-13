import type { Transaction } from '@/lib/db/schema';

export function parseAmount(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }

  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatAmount(amount: number): string {
  return Math.abs(amount).toFixed(2);
}

export function formatCurrency(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}¥${formatAmount(amount)}`;
}

export function formatDate(date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

export function getMonthlyTotals(
  transactions: Transaction[],
  now: Date = new Date()
): { income: number; expense: number } {
  const totals = transactions.reduce(
    (result, transaction) => {
      const { date } = transaction;
      if (
        date.getFullYear() !== now.getFullYear() ||
        date.getMonth() !== now.getMonth()
      ) {
        return result;
      }

      if (transaction.type === 'income') {
        result.income += transaction.amount;
      } else {
        result.expense += transaction.amount;
      }
      return result;
    },
    { income: 0, expense: 0 }
  );

  return {
    income: Math.round(totals.income * 100) / 100,
    expense: Math.round(totals.expense * 100) / 100,
  };
}
