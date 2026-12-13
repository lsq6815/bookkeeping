export type TransactionType = 'income' | 'expense';

export interface CategoryMeta {
  id: string;
  label: string;
  emoji: string;
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  { id: 'food', label: '餐饮', emoji: '🍜' },
  { id: 'transport', label: '交通', emoji: '🚌' },
  { id: 'shopping', label: '购物', emoji: '🛍️' },
  { id: 'housing', label: '居住', emoji: '🏠' },
  { id: 'entertainment', label: '娱乐', emoji: '🎮' },
  { id: 'medical', label: '医疗', emoji: '💊' },
  { id: 'other', label: '其他', emoji: '📦' },
];

export const INCOME_CATEGORIES: CategoryMeta[] = [
  { id: 'salary', label: '工资', emoji: '💰' },
  { id: 'bonus', label: '奖金', emoji: '🎁' },
  { id: 'investment', label: '理财', emoji: '📈' },
  { id: 'other', label: '其他', emoji: '💵' },
];

export const CATEGORIES: Record<TransactionType, CategoryMeta[]> = {
  expense: EXPENSE_CATEGORIES,
  income: INCOME_CATEGORIES,
};

export function getCategoryMeta(
  type: TransactionType,
  id: string
): CategoryMeta {
  const categories = CATEGORIES[type];
  return categories.find((category) => category.id === id) ?? categories[categories.length - 1];
}
