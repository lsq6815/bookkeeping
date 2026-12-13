import { View } from 'react-native';
import { AppText } from './AppText';
import { shadows } from '@/lib/theme';

export type StickerTone = 'peach' | 'butter' | 'mint' | 'cream' | 'berry';

const toneClass: Record<StickerTone, string> = {
  peach: 'bg-peach-100',
  butter: 'bg-butter-100',
  mint: 'bg-mint-100',
  cream: 'bg-cream-100',
  berry: 'bg-berry-100',
};

interface StickerBadgeProps {
  label: string;
  tone?: StickerTone;
  rotate?: boolean;
  className?: string;
}

export function StickerBadge({
  label,
  tone = 'butter',
  rotate = false,
  className,
}: StickerBadgeProps) {
  return (
    <View
      className={`self-start rounded-full px-3 py-1 ${toneClass[tone]} ${
        className ?? ''
      }`}
      style={[
        shadows.sticker,
        rotate ? { transform: [{ rotate: '-2deg' }] } : null,
      ]}
    >
      <AppText variant="caption" className="font-semibold">
        {label}
      </AppText>
    </View>
  );
}
