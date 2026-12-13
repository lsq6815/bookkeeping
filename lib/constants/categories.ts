import type { Category, CategoryTint } from '@/lib/db/schema';

export type TransactionType = 'income' | 'expense';

export const UNCATEGORIZED_ID = 'uncategorized';

export const DEFAULT_CATEGORY_EMOJI = '🏷️';
export const DEFAULT_CATEGORY_TINT: CategoryTint = 'cream';

export const EMOJI_OPTIONS = [
  '🏷️',
  '🍜',
  '🍔',
  '☕',
  '🍰',
  '🍎',
  '🚌',
  '🚗',
  '✈️',
  '🛍️',
  '👕',
  '🏠',
  '💡',
  '📱',
  '🎮',
  '🎬',
  '💊',
  '🏥',
  '📚',
  '✏️',
  '🐱',
  '🎁',
  '💰',
  '📈',
  '💵',
  '📦',
  '📝',
] as const;

export const CATEGORY_TINT_OPTIONS: { key: CategoryTint; label: string }[] = [
  { key: 'peach', label: '蜜桃' },
  { key: 'butter', label: '黄油' },
  { key: 'mint', label: '薄荷' },
  { key: 'berry', label: '莓果' },
  { key: 'cream', label: '奶油' },
];

export interface ResolvedCategory {
  id: string;
  label: string;
  emoji: string;
  tint: CategoryTint;
  isSystem: boolean;
}

const UNCATEGORIZED_FALLBACK: ResolvedCategory = {
  id: UNCATEGORIZED_ID,
  label: '未分类',
  emoji: '📝',
  tint: 'cream',
  isSystem: true,
};

export function createCategoryId(): string {
  const time = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 6);
  return `custom-${time}-${random}`;
}

export function resolveCategory(
  categories: readonly Category[],
  type: TransactionType,
  id: string
): ResolvedCategory {
  const category = categories.find(
    (item) => item.type === type && item.id === id
  );

  if (!category) {
    return UNCATEGORIZED_FALLBACK;
  }

  return {
    id: category.id,
    label: category.label,
    emoji: category.emoji,
    tint: category.tint,
    isSystem: category.isSystem,
  };
}
