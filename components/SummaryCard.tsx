import { Text, View } from 'react-native';
import { formatCurrency } from '@/lib/utils';

interface SummaryCardProps {
  income: number;
  expense: number;
}

export function SummaryCard({ income, expense }: SummaryCardProps) {
  return (
    <View className="mx-4 mt-4 rounded-2xl bg-gray-900 p-5">
      <Text className="text-sm text-gray-400">本月支出</Text>
      <Text className="mt-1 text-3xl font-bold text-white">
        {formatCurrency(expense)}
      </Text>
      <View className="mt-4 flex-row items-center">
        <Text className="text-sm text-gray-400">本月收入</Text>
        <Text className="ml-2 text-base font-semibold text-emerald-400">
          {formatCurrency(income)}
        </Text>
      </View>
    </View>
  );
}
