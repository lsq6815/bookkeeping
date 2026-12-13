import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Button,
  Chip,
  Input,
  Screen,
  SectionLabel,
} from '@/components/ui';
import { addTransaction } from '@/lib/api/transactions';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type TransactionType,
} from '@/lib/constants/categories';
import { shadows } from '@/lib/theme';
import { parseAmount } from '@/lib/utils';
import { useTransactionStore } from '@/stores/transactions';

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
];

export default function NewTransactionScreen() {
  const router = useRouter();
  const addTransactionToStore = useTransactionStore(
    (state) => state.addTransaction
  );
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleChangeType = (nextType: TransactionType) => {
    setType(nextType);
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setCategory(nextCategories[0].id);
  };

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      Alert.alert('金额无效', '请输入大于 0 的金额');
      return;
    }

    setIsSaving(true);
    try {
      const saved = await addTransaction({
        amount: parsedAmount,
        type,
        category,
        description: description.trim() || null,
        date: new Date(),
      });

      if (!saved) {
        throw new Error('未能写入账单');
      }

      addTransactionToStore(saved);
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
        className="flex-1 px-page"
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mt-4 flex-row rounded-full border border-cream-200 bg-cream-100 p-1">
          {TYPE_OPTIONS.map((option) => {
            const isActive = option.value === type;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => handleChangeType(option.value)}
                className={`flex-1 items-center rounded-full py-2.5 ${
                  isActive ? 'bg-white' : 'bg-transparent'
                }`}
                style={isActive ? shadows.sticker : undefined}
              >
                <AppText
                  variant="body"
                  tone={isActive ? 'primary' : 'muted'}
                  className={isActive ? 'font-semibold' : ''}
                >
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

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
          <View className="mt-2 flex-row flex-wrap justify-between">
            {categories.map((item) => (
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
          记完这一笔，继续好好生活
        </AppText>
      </ScrollView>
    </Screen>
  );
}
