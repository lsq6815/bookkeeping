import { Pressable, View } from 'react-native';
import { AppText } from './AppText';

interface ChipProps {
  label: string;
  emoji?: string;
  selected?: boolean;
  onPress?: () => void;
  className?: string;
}

export function Chip({
  label,
  emoji,
  selected = false,
  onPress,
  className,
}: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      className={`items-center justify-center rounded-md border px-2 py-3 ${
        selected
          ? 'border-peach-500 bg-peach-500'
          : 'border-cream-300 bg-white'
      } ${className ?? ''}`}
      style={({ pressed }) => (pressed ? { opacity: 0.85 } : null)}
    >
      {emoji ? (
        <View
          className={`mb-1 h-9 w-9 items-center justify-center rounded-full ${
            selected ? 'bg-peach-400' : 'bg-cream-100'
          }`}
        >
          <AppText variant="body">{emoji}</AppText>
        </View>
      ) : null}
      <AppText
        variant="caption"
        tone={selected ? 'inverse' : 'secondary'}
        className={selected ? 'font-semibold' : ''}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
