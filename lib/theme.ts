import { Platform, type TextStyle, type ViewStyle } from 'react-native';
import type { CategoryTint } from '@/lib/db/schema';
import tokens from '@/theme/tokens.json';

export const colors = tokens.colors;
export const radius = tokens.radius;
export const fontFamily = tokens.fontFamily;
export const fontSize = tokens.fontSize;
export const spacing = tokens.spacing;

export const placeholderColor = colors.cocoa[400];

export const shadows: Record<'card' | 'floating' | 'sticker', ViewStyle> = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: tokens.shadowColor.card,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 14,
    },
    android: { elevation: 3 },
    default: {},
  })!,
  floating: Platform.select<ViewStyle>({
    ios: {
      shadowColor: tokens.shadowColor.floating,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 18,
    },
    android: { elevation: 6 },
    default: {},
  })!,
  sticker: Platform.select<ViewStyle>({
    ios: {
      shadowColor: tokens.shadowColor.sticker,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.16,
      shadowRadius: 4,
    },
    android: { elevation: 1 },
    default: {},
  })!,
};

export const categoryTintColors: Record<CategoryTint, string> = {
  peach: colors.peach[100],
  butter: colors.butter[100],
  mint: colors.mint[100],
  berry: colors.berry[100],
  cream: colors.cream[100],
};

export function getCategoryTint(tint?: string | null): string {
  if (tint && tint in categoryTintColors) {
    return categoryTintColors[tint as CategoryTint];
  }

  return colors.cream[100];
}

export const amountColor = {
  income: colors.mint[500],
  expense: colors.berry[500],
  neutral: colors.cocoa[900],
} as const satisfies Record<string, string>;

export const amountTextStyle: TextStyle = {
  fontVariant: ['tabular-nums'],
};
