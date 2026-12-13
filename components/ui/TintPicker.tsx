import { Pressable, View } from 'react-native';
import { CATEGORY_TINT_OPTIONS } from '@/lib/constants/categories';
import type { CategoryTint } from '@/lib/db/schema';
import { categoryTintColors } from '@/lib/theme';
import { AppText } from './AppText';

interface TintPickerProps {
  value: CategoryTint;
  onChange: (tint: CategoryTint) => void;
  className?: string;
}

export function TintPicker({
  value,
  onChange,
  className,
}: TintPickerProps) {
  return (
    <View className={`flex-row ${className ?? ''}`}>
      {CATEGORY_TINT_OPTIONS.map((option) => {
        const isSelected = option.key === value;

        return (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`贴纸底色 ${option.label}`}
            onPress={() => onChange(option.key)}
            hitSlop={4}
            className="flex-1 items-center"
          >
            <View
              className={`h-11 w-11 items-center justify-center rounded-full border-2 ${
                isSelected ? 'border-cocoa-900' : 'border-transparent'
              }`}
            >
              <View
                className="h-9 w-9 items-center justify-center rounded-full border border-cream-200"
                style={{ backgroundColor: categoryTintColors[option.key] }}
              >
                {isSelected ? (
                  <AppText variant="caption" tone="secondary">
                    ✓
                  </AppText>
                ) : null}
              </View>
            </View>
            <AppText
              variant="caption"
              tone={isSelected ? 'primary' : 'muted'}
              className="mt-1"
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
