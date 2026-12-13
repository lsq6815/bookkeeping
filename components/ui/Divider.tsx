import { View } from 'react-native';

interface DividerProps {
  dashed?: boolean;
  className?: string;
}

export function Divider({ dashed = false, className }: DividerProps) {
  return (
    <View
      className={`my-3 h-px ${
        dashed
          ? 'border-t border-dashed border-cream-300'
          : 'bg-cream-200'
      } ${className ?? ''}`}
    />
  );
}
