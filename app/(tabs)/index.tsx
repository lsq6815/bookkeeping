import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionItem } from '@/components/TransactionItem';
import {
  AppText,
  ConfirmDialog,
  Screen,
  SectionLabel,
  StickerBadge,
} from '@/components/ui';
import { deleteTransaction, getTransactions } from '@/lib/api/transactions';
import { shadows } from '@/lib/theme';
import { getMonthlyTotals } from '@/lib/utils';
import { useTransactionStore } from '@/stores/transactions';

export function greetingForHour(hour: number): string {
  if (hour < 6) {
    return '夜深了';
  }
  if (hour < 11) {
    return '早上好';
  }
  if (hour < 14) {
    return '中午好';
  }
  if (hour < 18) {
    return '下午好';
  }
  return '晚上好';
}

export default function HomeScreen() {
  const router = useRouter();
  const transactions = useTransactionStore((state) => state.transactions);
  const setTransactions = useTransactionStore((state) => state.setTransactions);
  const removeTransaction = useTransactionStore(
    (state) => state.removeTransaction
  );
  const [isLoading, setIsLoading] = useState(true);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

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

  const handleDelete = useCallback((id: number) => {
    setPendingDeleteId(id);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (pendingDeleteId === null) {
      return;
    }

    const id = pendingDeleteId;
    setPendingDeleteId(null);

    deleteTransaction(id)
      .then(() => removeTransaction(id))
      .catch((error: unknown) => {
        Alert.alert(
          '删除失败',
          error instanceof Error ? error.message : '请稍后重试'
        );
      });
  }, [pendingDeleteId, removeTransaction]);

  const { income, expense } = getMonthlyTotals(transactions);
  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => b.date.getTime() - a.date.getTime() || b.id - a.id
      ),
    [transactions]
  );

  const now = useMemo(() => new Date(), []);
  const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日`;

  return (
    <Screen edges={['top']}>
      <View className="flex-row items-start justify-between px-page pt-2">
        <View>
          <AppText variant="caption" tone="muted">
            {dateLabel} · {greetingForHour(now.getHours())}
          </AppText>
          <AppText variant="display" className="mt-1">
            小账本
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="打开设计系统"
          onPress={() => router.push('/design-system')}
          hitSlop={12}
        >
          <StickerBadge label="设计系统" tone="peach" rotate />
        </Pressable>
      </View>

      <SummaryCard income={income} expense={expense} />

      <View className="mt-6 px-page">
        <SectionLabel hint={`${sortedTransactions.length} 笔`}>
          最近账单
        </SectionLabel>
      </View>

      <FlatList
        className="mt-1 flex-1"
        data={sortedTransactions}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            onPress={() =>
              router.push({
                pathname: '/transaction/edit',
                params: { id: String(item.id) },
              })
            }
            onLongPress={() => handleDelete(item.id)}
          />
        )}
        contentContainerStyle={
          sortedTransactions.length === 0
            ? { flexGrow: 1 }
            : { paddingBottom: 112 }
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="flex-1 items-center justify-center">
              <AppText variant="caption" tone="muted">
                正在翻开小账本…
              </AppText>
            </View>
          ) : (
            <EmptyState onPress={() => router.push('/transaction/new')} />
          )
        }
      />

      <Pressable
        className="absolute bottom-6 right-6 h-16 w-16 items-center justify-center rounded-full bg-peach-500"
        style={({ pressed }) => [
          shadows.floating,
          pressed ? { transform: [{ scale: 0.95 }], opacity: 0.9 } : null,
        ]}
        onPress={() => router.push('/transaction/new')}
        accessibilityRole="button"
        accessibilityLabel="记一笔"
      >
        <View style={{ width: 24, height: 24 }}>
          <View
            className="absolute rounded-full bg-white"
            style={{ width: 20, height: 2, top: 11, left: 2 }}
          />
          <View
            className="absolute rounded-full bg-white"
            style={{ width: 2, height: 20, top: 2, left: 11 }}
          />
        </View>
      </Pressable>

      <ConfirmDialog
        visible={pendingDeleteId !== null}
        title="删除这笔账单？"
        message="删除后无法恢复，确定要和它说再见吗？"
        confirmLabel="删除"
        cancelLabel="再想想"
        destructive
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />
    </Screen>
  );
}
