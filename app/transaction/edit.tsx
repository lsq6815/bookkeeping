import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TransactionForm } from '@/components/TransactionForm';
import { AppText, Button, Screen } from '@/components/ui';
import { useTransactionStore } from '@/stores/transactions';

export default function EditTransactionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const transactionId = Number(params.id);
  const transaction = useTransactionStore((state) =>
    state.transactions.find((item) => item.id === transactionId)
  );

  if (!transaction) {
    return (
      <Screen edges={['bottom']}>
        <View className="flex-1 items-center justify-center px-page">
          <AppText variant="title">账单不存在</AppText>
          <AppText variant="caption" tone="muted" className="mt-2 text-center">
            这笔账单可能已经被删除了。
          </AppText>
          <Button
            label="返回"
            variant="secondary"
            className="mt-6"
            onPress={() => router.back()}
          />
        </View>
      </Screen>
    );
  }

  return <TransactionForm transaction={transaction} />;
}
