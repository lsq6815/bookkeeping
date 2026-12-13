import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addTransaction } from '@/lib/api/transactions';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type TransactionType,
} from '@/lib/constants/categories';
import { parseAmount } from '@/lib/utils';
import { useTransactionStore } from '@/stores/transactions';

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
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mt-4 flex-row rounded-xl bg-gray-200 p-1">
          <Pressable
            className={`flex-1 items-center rounded-lg py-2 ${
              type === 'expense' ? 'bg-white' : 'bg-transparent'
            }`}
            onPress={() => handleChangeType('expense')}
          >
            <Text
              className={`text-sm font-semibold ${
                type === 'expense' ? 'text-gray-900' : 'text-gray-500'
              }`}
            >
              支出
            </Text>
          </Pressable>
          <Pressable
            className={`flex-1 items-center rounded-lg py-2 ${
              type === 'income' ? 'bg-white' : 'bg-transparent'
            }`}
            onPress={() => handleChangeType('income')}
          >
            <Text
              className={`text-sm font-semibold ${
                type === 'income' ? 'text-gray-900' : 'text-gray-500'
              }`}
            >
              收入
            </Text>
          </Pressable>
        </View>

        <Text className="mt-6 text-sm text-gray-500">金额</Text>
        <TextInput
          className="mt-2 rounded-xl bg-white px-4 py-4 text-3xl font-bold text-gray-900"
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor="#9CA3AF"
          keyboardType="decimal-pad"
        />

        <Text className="mt-6 text-sm text-gray-500">分类</Text>
        <View className="mt-2 flex-row flex-wrap justify-between">
          {categories.map((item) => {
            const isSelected = item.id === category;
            return (
              <Pressable
                key={item.id}
                className={`mb-3 w-[31%] items-center rounded-xl border py-3 ${
                  isSelected
                    ? 'border-gray-900 bg-gray-900'
                    : 'border-gray-200 bg-white'
                }`}
                onPress={() => setCategory(item.id)}
              >
                <Text className="text-xl">{item.emoji}</Text>
                <Text
                  className={`mt-1 text-xs ${
                    isSelected ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text className="mt-3 text-sm text-gray-500">备注</Text>
        <TextInput
          className="mt-2 rounded-xl bg-white px-4 py-3 text-base text-gray-900"
          value={description}
          onChangeText={setDescription}
          placeholder="添加备注（可选）"
          placeholderTextColor="#9CA3AF"
          maxLength={50}
        />

        <Pressable
          className={`mt-8 items-center rounded-xl py-4 ${
            isSaving ? 'bg-gray-400' : 'bg-gray-900'
          }`}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Text className="text-base font-semibold text-white">
            {isSaving ? '保存中…' : '保存'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
