import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';

interface EmptyStateProps {
  onPress: () => void;
}

export function EmptyState({ onPress }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-page py-20">
      <View className="relative mb-6">
        <View className="h-28 w-28 items-center justify-center rounded-full border border-dashed border-cream-300 bg-cream-100">
          <AppText className="text-5xl">📒</AppText>
        </View>
        <View className="absolute -right-2 -top-1 h-6 w-6 rounded-full bg-peach-100" />
        <View className="absolute -left-3 bottom-2 h-4 w-4 rounded-full bg-butter-300" />
      </View>
      <AppText variant="title">还没有账单</AppText>
      <AppText variant="caption" tone="muted" className="mt-2 text-center">
        从第一笔开始，记录生活里的小确幸
      </AppText>
      <Button label="记一笔" onPress={onPress} className="mt-6" />
    </View>
  );
}
