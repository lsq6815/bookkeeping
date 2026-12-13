import { View } from 'react-native';
import {
  AmountText,
  AppText,
  Card,
  Divider,
  StickerBadge,
} from '@/components/ui';

interface SummaryCardProps {
  income: number;
  expense: number;
}

export function SummaryCard({ income, expense }: SummaryCardProps) {
  return (
    <View className="mx-page mt-4">
      <Card className="relative overflow-visible">
        <View
          className="absolute -top-2 left-6 h-4 w-20 rounded-sm bg-butter-300 opacity-80"
          style={{ transform: [{ rotate: '-3deg' }] }}
        />
        <View className="flex-row items-center justify-between">
          <AppText variant="label" tone="secondary">
            本月支出
          </AppText>
          <StickerBadge label="本月" tone="butter" rotate />
        </View>
        <AmountText
          amount={expense}
          type="expense"
          size="lg"
          className="mt-2"
        />
        <Divider dashed />
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center rounded-full bg-mint-100 px-3 py-1.5">
            <AppText variant="caption" tone="secondary">
              收入
            </AppText>
            <AmountText
              amount={income}
              type="income"
              size="sm"
              className="ml-2"
            />
          </View>
          <AppText variant="caption" tone="muted">
            每一笔都算数
          </AppText>
        </View>
      </Card>
    </View>
  );
}
