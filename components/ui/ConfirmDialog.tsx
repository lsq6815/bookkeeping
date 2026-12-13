import { Modal, Pressable, View } from 'react-native';
import { shadows } from '@/lib/theme';
import { AppText } from './AppText';
import { Button } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  icon?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  icon = '🗑️',
  confirmLabel = '确定',
  cancelLabel = '取消',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center px-page">
        <Pressable
          className="absolute inset-0 bg-cocoa-900"
          style={{ opacity: 0.45 }}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="关闭弹窗"
        />
        <View
          className="w-full max-w-sm rounded-xl border border-cream-200 bg-cream-50 p-5"
          style={shadows.card}
          accessibilityViewIsModal
          accessibilityRole="alert"
        >
          {icon ? (
            <View className="mb-4 h-11 w-11 items-center justify-center rounded-full bg-berry-100">
              <AppText className="text-xl">{icon}</AppText>
            </View>
          ) : null}
          <AppText variant="title">{title}</AppText>
          {message ? (
            <AppText variant="body" tone="secondary" className="mt-2">
              {message}
            </AppText>
          ) : null}
          <View className="mt-6 flex-row">
            <Button
              label={cancelLabel}
              variant="secondary"
              className="mr-3 flex-1"
              onPress={onCancel}
            />
            <Button
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              className="flex-1"
              onPress={onConfirm}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
