import { Pressable, View } from 'react-native';
import { EMOJI_OPTIONS } from '@/lib/constants/categories';
import { AppText } from './AppText';

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  options?: readonly string[];
  className?: string;
}

export function EmojiPicker({
  value,
  onChange,
  options = EMOJI_OPTIONS,
  className,
}: EmojiPickerProps) {
  return (
    <View
      className={`flex-row flex-wrap justify-between ${className ?? ''}`}
    >
      {options.map((emoji) => {
        const isSelected = emoji === value;

        return (
          <Pressable
            key={emoji}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`表情 ${emoji}`}
            onPress={() => onChange(emoji)}
            className={`mb-2 h-11 w-[18%] items-center justify-center rounded-full border ${
              isSelected
                ? 'border-peach-500 bg-peach-100'
                : 'border-cream-200 bg-white'
            }`}
            style={({ pressed }) => (pressed ? { opacity: 0.85 } : null)}
          >
            <AppText className="text-lg">{emoji}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
