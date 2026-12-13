import { Platform, type TextStyle, type ViewStyle } from 'react-native';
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

export const categoryTint: Record<string, string> = {
  food: colors.peach[100],
  transport: colors.butter[100],
  shopping: colors.berry[100],
  housing: colors.cream[100],
  entertainment: colors.mint[100],
  medical: colors.berry[100],
  other: colors.cream[200],
  salary: colors.butter[100],
  bonus: colors.peach[100],
  investment: colors.mint[100],
};

export function getCategoryTint(category: string): string {
  return categoryTint[category] ?? colors.cream[100];
}

export const amountColor = {
  income: colors.mint[500],
  expense: colors.berry[500],
  neutral: colors.cocoa[900],
} as const satisfies Record<string, string>;

export const amountTextStyle: TextStyle = {
  fontVariant: ['tabular-nums'],
};
