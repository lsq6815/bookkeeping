import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';
import { AppText } from './AppText';
import { colors, shadows } from '@/lib/theme';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'dangerGhost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-peach-500 border border-peach-500',
  secondary: 'bg-white border border-cream-300',
  ghost: 'bg-transparent border border-transparent',
  danger: 'bg-danger-500 border border-danger-500',
  dangerGhost: 'bg-transparent border border-transparent',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 rounded-full',
  md: 'px-5 py-3 rounded-full',
  lg: 'px-6 py-4 rounded-lg',
};

const textTone: Record<
  ButtonVariant,
  'inverse' | 'primary' | 'secondary' | 'danger'
> = {
  primary: 'inverse',
  secondary: 'primary',
  ghost: 'secondary',
  danger: 'inverse',
  dangerGhost: 'danger',
};

interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
}

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={`flex-row items-center justify-center ${variantClass[variant]} ${
        sizeClass[size]
      } ${isDisabled ? 'opacity-60' : ''} ${className ?? ''}`}
      style={({ pressed }) => [
        (variant === 'primary' || variant === 'danger') && !isDisabled
          ? shadows.floating
          : null,
        pressed && !isDisabled ? { opacity: 0.88, transform: [{ scale: 0.97 }] } : null,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'primary' || variant === 'danger'
              ? colors.cream[50]
              : colors.peach[500]
          }
        />
      ) : (
        <AppText variant="body" tone={textTone[variant]} className="font-semibold">
          {label}
        </AppText>
      )}
    </Pressable>
  );
}
