import { TextInput, type TextInputProps } from 'react-native';
import { fontFamily, placeholderColor } from '@/lib/theme';

interface InputProps extends TextInputProps {
  size?: 'md' | 'lg';
  className?: string;
}

export function Input({
  size = 'md',
  className,
  style,
  ...props
}: InputProps) {
  const sizeClass =
    size === 'lg'
      ? 'px-4 py-4 text-amount font-display'
      : 'px-4 py-3 text-body';

  return (
    <TextInput
      className={`rounded-md border border-cream-200 bg-white text-cocoa-900 ${sizeClass} ${
        className ?? ''
      }`}
      placeholderTextColor={placeholderColor}
      style={[
        size === 'lg' ? { fontFamily: fontFamily.display } : null,
        style,
      ]}
      {...props}
    />
  );
}
