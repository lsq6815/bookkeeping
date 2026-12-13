import { View } from 'react-native';
import { AppText } from './AppText';

interface SectionLabelProps {
  children: string;
  hint?: string;
  className?: string;
}

export function SectionLabel({
  children,
  hint,
  className,
}: SectionLabelProps) {
  return (
    <View className={`mb-2 flex-row items-center ${className ?? ''}`}>
      <View className="mr-2 h-2 w-2 rounded-full bg-peach-400" />
      <AppText variant="label" tone="secondary">
        {children}
      </AppText>
      {hint ? (
        <AppText variant="caption" tone="muted" className="ml-auto">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
