import { Text, type TextProps } from 'react-native';
import { amountTextStyle } from '@/lib/theme';

export type AppTextVariant =
  | 'display'
  | 'title'
  | 'body'
  | 'caption'
  | 'label'
  | 'amount';

export type AppTextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'inverse'
  | 'income'
  | 'expense'
  | 'danger';

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  tone?: AppTextTone;
  className?: string;
}

const variantClass: Record<AppTextVariant, string> = {
  display: 'text-display',
  title: 'text-title',
  body: 'text-body',
  caption: 'text-caption',
  label: 'text-caption font-semibold tracking-wide',
  amount: 'text-amount',
};

const toneClass: Record<AppTextTone, string> = {
  primary: 'text-cocoa-900',
  secondary: 'text-cocoa-700',
  muted: 'text-cocoa-400',
  inverse: 'text-white',
  income: 'text-mint-500',
  expense: 'text-berry-500',
  danger: 'text-danger-500',
};

const displayVariants: AppTextVariant[] = ['display', 'title', 'amount'];

export function AppText({
  variant = 'body',
  tone = 'primary',
  className,
  style,
  ...props
}: AppTextProps) {
  const classes = [
    variantClass[variant],
    toneClass[tone],
    displayVariants.includes(variant) ? 'font-display' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Text
      className={classes}
      style={[variant === 'amount' ? amountTextStyle : null, style]}
      {...props}
    />
  );
}
