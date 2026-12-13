import { Pressable, View } from 'react-native';
import {
  AmountText,
  AppText,
} from '@/components/ui';
import type { Transaction } from '@/lib/db/schema';
import { resolveCategory } from '@/lib/constants/categories';
import { getCategoryTint, shadows } from '@/lib/theme';
import { formatAmount, formatDate } from '@/lib/utils';
import { useCategoryStore } from '@/stores/categories';

interface TransactionItemProps {
  transaction: Transaction;
  onPress: () => void;
  onLongPress: () => void;
}

export function TransactionItem({
  transaction,
  onPress,
  onLongPress,
}: TransactionItemProps) {
  const categories = useCategoryStore((state) => state.categories);
  const category = resolveCategory(
    categories,
    transaction.type,
    transaction.category
  );
  const isIncome = transaction.type === 'income';

  return (
    <Pressable
      className="mx-page mb-3 flex-row items-center rounded-lg border border-cream-200 bg-white p-4"
      style={({ pressed }) => [
        shadows.card,
        pressed ? { opacity: 0.88, transform: [{ scale: 0.99 }] } : null,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${category.label} ${isIncome ? '收入' : '支出'} ${formatAmount(transaction.amount)} 元`}
      accessibilityHint="点按可编辑，长按可删除"
    >
      <View
        className="h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: getCategoryTint(category.tint) }}
      >
        <AppText className="text-lg">{category.emoji}</AppText>
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="body" className="font-semibold">
          {category.label}
        </AppText>
        <AppText
          variant="caption"
          tone="muted"
          className="mt-0.5"
          numberOfLines={1}
        >
          {transaction.description ? `${transaction.description} · ` : ''}
          {formatDate(transaction.date)}
        </AppText>
      </View>
      <AmountText
        amount={transaction.amount}
        type={isIncome ? 'income' : 'expense'}
        signed
      />
    </Pressable>
  );
}
