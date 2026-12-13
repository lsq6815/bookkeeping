import { formatCurrency } from '@/lib/utils';
import { AppText } from './AppText';

interface AmountTextProps {
  amount: number;
  type?: 'income' | 'expense' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  signed?: boolean;
  className?: string;
}

export function AmountText({
  amount,
  type = 'neutral',
  size = 'md',
  signed = false,
  className,
}: AmountTextProps) {
  const prefix =
    signed && type === 'income' ? '+' : signed && type === 'expense' ? '-' : '';
  const tone =
    type === 'income' ? 'income' : type === 'expense' ? 'expense' : 'primary';
  const variant = size === 'lg' ? 'amount' : size === 'sm' ? 'body' : 'title';
  const classes = size === 'sm' ? `font-display ${className ?? ''}` : className;

  return (
    <AppText variant={variant} tone={tone} className={classes}>
      {prefix}
      {formatCurrency(amount)}
    </AppText>
  );
}
