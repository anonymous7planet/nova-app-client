/**
 * 경고창·확인창을 그리는 컴포넌트. 앱에 한 번만 둔다 (`AppProviders`).
 */
import { useTranslation } from 'react-i18next';
import { Modal, Text, View } from 'react-native';
import { Button } from '../Button';
import { useDialogStore } from './dialogStore';

export function DialogHost() {
  const { t } = useTranslation();
  const current = useDialogStore((s) => s.queue[0]);
  const close = useDialogStore((s) => s.close);

  if (!current) return null;

  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      // Android 뒤로 가기 버튼은 '취소'로 처리한다
      onRequestClose={() => close(current.id, false)}
    >
      <View className="flex-1 items-center justify-center bg-black/50 p-6">
        <View
          accessibilityViewIsModal
          role="alertdialog"
          className="w-full max-w-sm rounded-xl bg-card p-6"
        >
          {current.title && (
            <Text accessibilityRole="header" className="mb-2 text-lg font-semibold text-foreground">
              {current.title}
            </Text>
          )}
          <Text className="text-base text-foreground">{current.message}</Text>
          {current.description && (
            <Text className="mt-2 text-xs text-muted-foreground">{current.description}</Text>
          )}
          <View className="mt-6 flex-row justify-end gap-2">
            {current.type === 'confirm' && (
              <Button variant="outline" onPress={() => close(current.id, false)}>
                {current.cancelText ?? t('button.cancel')}
              </Button>
            )}
            <Button onPress={() => close(current.id, true)}>
              {current.confirmText ?? t('button.confirm')}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
