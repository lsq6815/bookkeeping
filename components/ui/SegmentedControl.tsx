import { Pressable, View } from 'react-native';
import { shadows } from '@/lib/theme';
import { AppText } from './AppText';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <View
      className={`flex-row rounded-full border border-cream-200 bg-cream-100 p-1 ${
        className ?? ''
      }`}
    >
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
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
  );
}
