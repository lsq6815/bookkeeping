import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import { shadows } from '@/lib/theme';

export type CardSurface = 'solid' | 'dashed' | 'tinted' | 'peach';

const surfaceClass: Record<CardSurface, string> = {
  solid: 'bg-white border border-cream-200',
  dashed: 'bg-cream-50 border border-dashed border-cream-300',
  tinted: 'bg-cream-100 border border-cream-200',
  peach: 'bg-peach-100 border border-peach-100',
};

interface CardProps extends ViewProps {
  children: ReactNode;
  surface?: CardSurface;
  className?: string;
  elevated?: boolean;
}

export function Card({
  children,
  surface = 'solid',
  className,
  elevated = true,
  style,
  ...props
}: CardProps) {
  return (
    <View
      className={`rounded-lg p-card ${surfaceClass[surface]} ${className ?? ''}`}
      style={[elevated ? shadows.card : null, style]}
      {...props}
    >
      {children}
    </View>
  );
}
