import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, ScrollView, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AppText,
  Button,
  EmojiPicker,
  Input,
  Screen,
  SectionLabel,
  SegmentedControl,
  TintPicker,
  type SegmentedOption,
} from '@/components/ui';
import { addCategory, updateCategory } from '@/lib/api/categories';
import {
  DEFAULT_CATEGORY_EMOJI,
  DEFAULT_CATEGORY_TINT,
  type TransactionType,
} from '@/lib/constants/categories';
import type { CategoryTint } from '@/lib/db/schema';
import { getCategoryTint } from '@/lib/theme';
import { useCategoryStore } from '@/stores/categories';

const MAX_LABEL_LENGTH = 8;

const TYPE_OPTIONS: SegmentedOption<TransactionType>[] = [
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
];

export default function CategoryEditScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string; id?: string }>();
  const categories = useCategoryStore((state) => state.categories);
  const isLoaded = useCategoryStore((state) => state.isLoaded);
  const upsertCategory = useCategoryStore((state) => state.upsertCategory);

  const requestedType: TransactionType =
    params.type === 'income' ? 'income' : 'expense';
  const isEditing = Boolean(params.id);
  const editingCategory = useMemo(() => {
    if (!params.id) {
      return undefined;
    }

    return categories.find(
      (category) =>
        category.id === params.id &&
        (!params.type || category.type === params.type)
    );
  }, [categories, params.id, params.type]);

  const [type, setType] = useState<TransactionType>(requestedType);
  const [label, setLabel] = useState('');
  const [emoji, setEmoji] = useState(DEFAULT_CATEGORY_EMOJI);
  const [tint, setTint] = useState<CategoryTint>(DEFAULT_CATEGORY_TINT);
  const [isSaving, setIsSaving] = useState(false);
  const [labelTouched, setLabelTouched] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const hydratedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!editingCategory || hydratedIdRef.current === editingCategory.id) {
      return;
    }

    hydratedIdRef.current = editingCategory.id;
    setType(editingCategory.type);
    setLabel(editingCategory.label);
    setEmoji(editingCategory.emoji);
    setTint(editingCategory.tint);
  }, [editingCategory]);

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

  const trimmedLabel = label.trim();
  const duplicate = categories.some(
    (category) =>
      category.type === type &&
      category.id !== params.id &&
      category.label.trim() === trimmedLabel
  );
  const labelError = !trimmedLabel
    ? '请输入分类名称'
    : trimmedLabel.length > MAX_LABEL_LENGTH
      ? `名称最多 ${MAX_LABEL_LENGTH} 个字`
      : duplicate
        ? '这个分类已经有同名分类了'
        : null;

  const handleSave = async () => {
    if (isSaving || labelError) {
      setLabelTouched(true);
      return;
    }

    setIsSaving(true);

    try {
      const saved =
        isEditing && params.id
          ? await updateCategory(type, params.id, {
              label: trimmedLabel,
              emoji,
              tint,
            })
          : await addCategory({
              type,
              label: trimmedLabel,
              emoji,
              tint,
            });

      if (!saved) {
        throw new Error('未能保存分类');
      }

      upsertCategory(saved);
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

  if (isEditing && !isLoaded) {
    return (
      <Screen edges={['bottom']}>
        <View className="flex-1 items-center justify-center">
          <AppText variant="caption" tone="muted">
            正在加载分类…
          </AppText>
        </View>
      </Screen>
    );
  }

  if (isEditing && (!editingCategory || editingCategory.isSystem)) {
    return (
      <Screen edges={['bottom']}>
        <Stack.Screen options={{ title: '分类' }} />
        <View className="flex-1 items-center justify-center px-page">
          <AppText variant="title">
            {editingCategory?.isSystem ? '系统分类不可编辑' : '分类不存在'}
          </AppText>
          <AppText variant="caption" tone="muted" className="mt-2 text-center">
            {editingCategory?.isSystem
              ? '「未分类」用于接住被删除分类的账单，不能修改。'
              : '这个分类可能已经被删除了。'}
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

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen
        options={{ title: isEditing ? '编辑分类' : '新建分类' }}
      />
      <ScrollView
        ref={scrollRef}
        className="flex-1 px-page"
        contentContainerStyle={{ paddingBottom: 40 + keyboardHeight }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {!isEditing ? (
          <View className="mt-4">
            <SectionLabel>收支类型</SectionLabel>
            <SegmentedControl
              className="mt-2"
              options={TYPE_OPTIONS}
              value={type}
              onChange={setType}
            />
          </View>
        ) : null}

        <View className={isEditing ? 'mt-4' : 'mt-6'}>
          <SectionLabel hint={`${trimmedLabel.length}/${MAX_LABEL_LENGTH}`}>
            名称
          </SectionLabel>
          <Input
            className="mt-2"
            value={label}
            onChangeText={setLabel}
            onBlur={() => setLabelTouched(true)}
            placeholder="例如：咖啡"
            maxLength={MAX_LABEL_LENGTH}
            accessibilityLabel="分类名称"
            onFocus={() => {
              setTimeout(
                () => scrollRef.current?.scrollToEnd({ animated: true }),
                250
              );
            }}
          />
          {labelError && (labelTouched || label.length > 0) ? (
            <AppText variant="caption" tone="danger" className="mt-2">
              {labelError}
            </AppText>
          ) : null}
        </View>

        <View className="mt-6">
          <SectionLabel>emoji</SectionLabel>
          <EmojiPicker
            className="mt-2"
            value={emoji}
            onChange={setEmoji}
          />
        </View>

        <View className="mt-3">
          <SectionLabel hint="账单图标的底色">贴纸底色</SectionLabel>
          <TintPicker className="mt-3" value={tint} onChange={setTint} />
        </View>

        <View className="mt-6">
          <SectionLabel>预览</SectionLabel>
          <View className="mt-2 flex-row items-center rounded-lg border border-cream-200 bg-white p-4">
            <View
              className="h-11 w-11 items-center justify-center rounded-full"
              style={{ backgroundColor: getCategoryTint(tint) }}
            >
              <AppText className="text-lg">{emoji}</AppText>
            </View>
            <AppText variant="body" className="ml-3 font-semibold">
              {trimmedLabel || '分类名称'}
            </AppText>
          </View>
        </View>

        <Button
          label={isSaving ? '保存中…' : '保存'}
          loading={isSaving}
          disabled={Boolean(labelError)}
          size="lg"
          className="mt-8"
          onPress={() => {
            void handleSave();
          }}
        />
        <AppText variant="caption" tone="muted" className="mt-4 text-center">
          保存后会立即出现在「记一笔」里
        </AppText>
      </ScrollView>
    </Screen>
  );
}
