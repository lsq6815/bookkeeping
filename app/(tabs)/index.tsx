import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionItem } from '@/components/TransactionItem';
import { deleteTransaction, getTransactions } from '@/lib/api/transactions';
import { getMonthlyTotals } from '@/lib/utils';
import { useTransactionStore } from '@/stores/transactions';

export default function HomeScreen() {
  const router = useRouter();
  const transactions = useTransactionStore((state) => state.transactions);
  const setTransactions = useTransactionStore((state) => state.setTransactions);
  const removeTransaction = useTransactionStore(
    (state) => state.removeTransaction
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    getTransactions()
      .then((records) => {
        if (isActive) {
          setTransactions(records);
        }
      })
      .catch((error: unknown) => {
        Alert.alert(
          '加载失败',
          error instanceof Error ? error.message : '请稍后重试'
        );
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [setTransactions]);

  const handleDelete = useCallback(
    (id: number) => {
      Alert.alert('删除账单', '确定要删除这笔账单吗？', [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            deleteTransaction(id)
              .then(() => removeTransaction(id))
              .catch((error: unknown) => {
                Alert.alert(
                  '删除失败',
                  error instanceof Error ? error.message : '请稍后重试'
                );
              });
          },
        },
      ]);
    },
    [removeTransaction]
  );

  const { income, expense } = getMonthlyTotals(transactions);
  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => b.date.getTime() - a.date.getTime() || b.id - a.id
      ),
    [transactions]
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <View className="px-4 pb-1 pt-2">
        <Text className="text-2xl font-bold text-gray-900">账单</Text>
      </View>
      <SummaryCard income={income} expense={expense} />
      <FlatList
        className="mt-4 flex-1"
        data={sortedTransactions}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            onLongPress={() => handleDelete(item.id)}
          />
        )}
        contentContainerStyle={
          sortedTransactions.length === 0
            ? { flexGrow: 1 }
            : { paddingBottom: 96 }
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-sm text-gray-400">加载中…</Text>
            </View>
          ) : (
            <EmptyState onPress={() => router.push('/transaction/new')} />
          )
        }
      />
      <Pressable
        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-gray-900"
        onPress={() => router.push('/transaction/new')}
        accessibilityLabel="记一笔"
      >
        <Text className="text-2xl text-white">＋</Text>
      </Pressable>
    </SafeAreaView>
  );
}
