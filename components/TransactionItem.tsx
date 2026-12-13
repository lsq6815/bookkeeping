import { Pressable, Text, View } from 'react-native';
import type { Transaction } from '@/lib/db/schema';
import { getCategoryMeta } from '@/lib/constants/categories';
import { formatCurrency, formatDate } from '@/lib/utils';

interface TransactionItemProps {
  transaction: Transaction;
  onLongPress: () => void;
}

export function TransactionItem({
  transaction,
  onLongPress,
}: TransactionItemProps) {
  const category = getCategoryMeta(transaction.type, transaction.category);
  const isIncome = transaction.type === 'income';

  return (
    <Pressable
      className="mx-4 mb-2 flex-row items-center rounded-xl bg-white p-4"
      onLongPress={onLongPress}
      accessibilityLabel={`${category.label} ${formatCurrency(transaction.amount)}`}
    >
      <View className="h-10 w-10 items-center justify-center rounded-full bg-gray-100">
        <Text className="text-lg">{category.emoji}</Text>
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-base font-medium text-gray-900">
          {category.label}
        </Text>
        <Text className="mt-0.5 text-xs text-gray-400">
          {transaction.description ? `${transaction.description} · ` : ''}
          {formatDate(transaction.date)}
        </Text>
      </View>
      <Text
        className={`text-base font-semibold ${
          isIncome ? 'text-emerald-600' : 'text-red-500'
        }`}
      >
        {isIncome ? '+' : '-'}
        {formatCurrency(transaction.amount)}
      </Text>
    </Pressable>
  );
}
