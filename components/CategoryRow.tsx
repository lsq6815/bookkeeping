import { View } from 'react-native';
import { AppText, Button, StickerBadge } from '@/components/ui';
import type { Category } from '@/lib/db/schema';
import { getCategoryTint, shadows } from '@/lib/theme';

interface CategoryRowProps {
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
}

export function CategoryRow({
  category,
  onEdit,
  onDelete,
}: CategoryRowProps) {
  return (
    <View
      className="mx-page mb-3 flex-row items-center rounded-lg border border-cream-200 bg-white p-4"
      style={shadows.card}
    >
      <View
        className="h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: getCategoryTint(category.tint) }}
      >
        <AppText className="text-lg">{category.emoji}</AppText>
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="body" className="font-semibold" numberOfLines={1}>
          {category.label}
        </AppText>
      </View>
      {category.isSystem ? (
        <StickerBadge label="系统" tone="cream" />
      ) : (
        <>
          <Button
            label="编辑"
            variant="ghost"
            size="sm"
            className="min-h-11"
            accessibilityLabel={`编辑${category.label}分类`}
            onPress={onEdit}
          />
          <Button
            label="删除"
            variant="dangerGhost"
            size="sm"
            className="min-h-11"
            accessibilityLabel={`删除${category.label}分类`}
            onPress={onDelete}
          />
        </>
      )}
    </View>
  );
}

