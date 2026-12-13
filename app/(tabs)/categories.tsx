import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CategoryRow } from '@/components/CategoryRow';
import {
  AppText,
  Button,
  Card,
  ConfirmDialog,
  Screen,
  SectionLabel,
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui';
import {
  deleteCategory,
  getCategoryUsageCount,
} from '@/lib/api/categories';
import {
  UNCATEGORIZED_ID,
  type TransactionType,
} from '@/lib/constants/categories';
import type { Category } from '@/lib/db/schema';
import { loadCategories } from '@/lib/load-categories';
import { useCategoryStore } from '@/stores/categories';
import { useTransactionStore } from '@/stores/transactions';

const TYPE_OPTIONS: SegmentedOption<TransactionType>[] = [
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
];

interface PendingDelete {
  type: TransactionType;
  id: string;
  label: string;
  count: number;
}

export default function CategoriesScreen() {
  const router = useRouter();
  const categories = useCategoryStore((state) => state.categories);
  const isLoaded = useCategoryStore((state) => state.isLoaded);
  const isLoading = useCategoryStore((state) => state.isLoading);
  const error = useCategoryStore((state) => state.error);
  const removeCategory = useCategoryStore((state) => state.removeCategory);
  const reassignCategory = useTransactionStore(
    (state) => state.reassignCategory
  );

  const [type, setType] = useState<TransactionType>('expense');
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(
    null
  );
  const [isCounting, setIsCounting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    void loadCategories();
  }, []);

  const visibleCategories = useMemo(
    () =>
      categories.filter((category) => category.type === type),
    [categories, type]
  );

  const handleDeletePress = useCallback(
    async (category: Category) => {
      if (isCounting) {
        return;
      }

      setIsCounting(true);
      try {
        const count = await getCategoryUsageCount(
          category.type,
          category.id
        );
        setPendingDelete({
          type: category.type,
          id: category.id,
          label: category.label,
          count,
        });
      } catch (error: unknown) {
        Alert.alert(
          '无法删除',
          error instanceof Error ? error.message : '请稍后重试'
        );
      } finally {
        setIsCounting(false);
      }
    },
    [isCounting]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDelete || isDeleting) {
      return;
    }

    const target = pendingDelete;
    setIsDeleting(true);

    try {
      await deleteCategory(target.type, target.id);
      removeCategory(target.type, target.id);
      reassignCategory(target.type, target.id, UNCATEGORIZED_ID);
      setPendingDelete(null);
    } catch (error: unknown) {
      Alert.alert(
        '删除失败',
        error instanceof Error ? error.message : '请稍后重试'
      );
    } finally {
      setIsDeleting(false);
    }
  }, [pendingDelete, isDeleting, removeCategory, reassignCategory]);

  const sectionTitle = type === 'expense' ? '支出分类' : '收入分类';

  return (
    <Screen edges={['top']}>
      <View className="px-page pt-2">
        <AppText variant="caption" tone="muted">
          按收支管理你的分类
        </AppText>
        <AppText variant="display" className="mt-1">
          分类
        </AppText>
      </View>

      <ScrollView
        className="mt-4 flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-page">
          <SegmentedControl
            options={TYPE_OPTIONS}
            value={type}
            onChange={setType}
          />
        </View>

        <View className="mt-6 px-page">
          <SectionLabel hint={`${visibleCategories.length} 个`}>
            {sectionTitle}
          </SectionLabel>
        </View>

        {error ? (
          <View className="mt-3 px-page">
            <Card surface="dashed" elevated={false}>
              <AppText variant="body" tone="secondary">
                分类加载失败：{error}
              </AppText>
              <Button
                label="重试"
                variant="secondary"
                className="mt-3 self-start"
                onPress={() => {
                  void loadCategories();
                }}
              />
            </Card>
          </View>
        ) : null}

        {isLoading && !isLoaded ? (
          <View className="mt-6 items-center">
            <AppText variant="caption" tone="muted">
              正在加载分类…
            </AppText>
          </View>
        ) : (
          <View className="mt-3">
            {visibleCategories.map((category) => (
              <CategoryRow
                key={`${category.type}-${category.id}`}
                category={category}
                onEdit={() =>
                  router.push({
                    pathname: '/category/edit',
                    params: { type: category.type, id: category.id },
                  })
                }
                onDelete={() => {
                  void handleDeletePress(category);
                }}
              />
            ))}
          </View>
        )}

        <View className="mt-2 px-page">
          <Button
            label="新建分类"
            size="lg"
            onPress={() =>
              router.push({
                pathname: '/category/edit',
                params: { type },
              })
            }
          />
          <AppText
            variant="caption"
            tone="muted"
            className="mt-3 text-center"
          >
            「未分类」会接住被删除分类下的账单
          </AppText>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={pendingDelete !== null}
        title={
          pendingDelete ? `删除「${pendingDelete.label}」分类？` : '删除分类？'
        }
        message={
          pendingDelete
            ? pendingDelete.count > 0
              ? `有 ${pendingDelete.count} 笔账单属于这个分类，删除后它们会归入「未分类」。`
              : '删除后无法恢复。'
            : undefined
        }
        confirmLabel="删除"
        cancelLabel="再想想"
        destructive
        onCancel={() => {
          if (!isDeleting) {
            setPendingDelete(null);
          }
        }}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </Screen>
  );
}
