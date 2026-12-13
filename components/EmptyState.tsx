import { Pressable, Text, View } from 'react-native';

interface EmptyStateProps {
  onPress: () => void;
}

export function EmptyState({ onPress }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center py-24">
      <Text className="text-5xl">📒</Text>
      <Text className="mt-4 text-base text-gray-500">还没有账单</Text>
      <Pressable
        className="mt-6 rounded-full bg-gray-900 px-6 py-3"
        onPress={onPress}
      >
        <Text className="text-sm font-semibold text-white">记一笔</Text>
      </Pressable>
    </View>
  );
}
