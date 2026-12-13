import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Button,
  Chip,
  Input,
  Screen,
  SectionLabel,
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui';
import {
  addTransaction,
  updateTransaction as updateTransactionRecord,
} from '@/lib/api/transactions';
import type { TransactionType } from '@/lib/constants/categories';
import type { Transaction } from '@/lib/db/schema';
import { loadCategories } from '@/lib/load-categories';
import { parseAmount } from '@/lib/utils';
import { useCategoryStore } from '@/stores/categories';
import { useTransactionStore } from '@/stores/transactions';

const TYPE_OPTIONS: SegmentedOption<TransactionType>[] = [
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
];

interface TransactionFormProps {
  transaction?: Transaction;
}

export function TransactionForm({ transaction }: TransactionFormProps) {
  const router = useRouter();
  const isEditing = Boolean(transaction);
  const addTransactionToStore = useTransactionStore(
    (state) => state.addTransaction
  );
  const updateTransactionInStore = useTransactionStore(
    (state) => state.updateTransaction
  );
  const categories = useCategoryStore((state) => state.categories);
  const isCategoriesLoaded = useCategoryStore((state) => state.isLoaded);
  const isCategoriesLoading = useCategoryStore((state) => state.isLoading);
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? 'expense'
  );
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : ''
  );
  const [category, setCategory] = useState(transaction?.category ?? '');
  const [description, setDescription] = useState(
    transaction?.description ?? ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
      setTimeout(
        () => scrollRef.current?.scrollToEnd({ animated: true }),
        120
      );
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const typeCategories = useMemo(
    () => categories.filter((item) => item.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (!isCategoriesLoaded) {
      void loadCategories();
    }
  }, [isCategoriesLoaded]);

  useEffect(() => {
    if (
      typeCategories.length > 0 &&
      !typeCategories.some((item) => item.id === category)
    ) {
      setCategory(typeCategories[0].id);
    }
  }, [typeCategories, category]);

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    if (!category) {
      Alert.alert('缺少分类', '请先选择一个分类');
      return;
    }

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      Alert.alert('金额无效', '请输入大于 0 的金额');
      return;
    }

    setIsSaving(true);
    try {
      const patch = {
        amount: parsedAmount,
        type,
        category,
        description: description.trim() || null,
      };

      if (transaction) {
        const saved = await updateTransactionRecord(transaction.id, patch);

        if (!saved) {
          throw new Error('未能保存账单');
        }

        updateTransactionInStore(saved);
      } else {
        const saved = await addTransaction({ ...patch, date: new Date() });

        if (!saved) {
          throw new Error('未能写入账单');
        }

        addTransactionToStore(saved);
      }

      router.back();
    } catch (error: unknown) {
      Alert.alert(
        '保存失败',
        error instanceof Error ? error.message : '请稍后重试'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen edges={['bottom']}>
      <ScrollView
        ref={scrollRef}
        className="flex-1 px-page"
        contentContainerStyle={{ paddingBottom: 40 + keyboardHeight }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <SegmentedControl
          className="mt-4"
          options={TYPE_OPTIONS}
          value={type}
          onChange={setType}
        />

        <View className="mt-6">
          <SectionLabel hint="必填">金额</SectionLabel>
          <Input
            size="lg"
            className="mt-2"
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
            accessibilityLabel="金额"
          />
        </View>

        <View className="mt-6">
          <SectionLabel>分类</SectionLabel>
          {typeCategories.length === 0 ? (
            <AppText variant="caption" tone="muted" className="mt-2">
              {isCategoriesLoading
                ? '正在加载分类…'
                : '暂时没有可用分类，去「分类」页添加一个吧'}
            </AppText>
          ) : (
            <View className="mt-2 flex-row flex-wrap justify-between">
              {typeCategories.map((item) => (
                <Chip
                  key={item.id}
                  className="mb-3 w-[31%]"
                  label={item.label}
                  emoji={item.emoji}
                  selected={item.id === category}
                  onPress={() => setCategory(item.id)}
                />
              ))}
            </View>
          )}
        </View>

        <View className="mt-3">
          <SectionLabel>备注</SectionLabel>
          <Input
            className="mt-2"
            value={description}
            onChangeText={setDescription}
            placeholder="添加备注（可选）"
            maxLength={50}
            accessibilityLabel="备注"
            onFocus={() => {
              setTimeout(
                () => scrollRef.current?.scrollToEnd({ animated: true }),
                250
              );
            }}
          />
        </View>

        <Button
          label={isSaving ? '保存中…' : '保存'}
          loading={isSaving}
          size="lg"
          className="mt-8"
          onPress={handleSave}
        />
        <AppText variant="caption" tone="muted" className="mt-4 text-center">
          {isEditing
            ? '修改会立即同步到账单列表'
            : '记完这一笔，继续好好生活'}
        </AppText>
      </ScrollView>
    </Screen>
  );
}
