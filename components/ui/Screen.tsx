import type { ReactNode } from 'react';
import {
  SafeAreaView,
  type SafeAreaViewProps,
} from 'react-native-safe-area-context';

interface ScreenProps extends SafeAreaViewProps {
  children: ReactNode;
  tone?: 'cream' | 'white';
}

export function Screen({
  children,
  className,
  tone = 'cream',
  ...props
}: ScreenProps) {
  return (
    <SafeAreaView
      className={`flex-1 ${
        tone === 'cream' ? 'bg-cream-50' : 'bg-white'
      } ${className ?? ''}`}
      {...props}
    >
      {children}
    </SafeAreaView>
  );
}
