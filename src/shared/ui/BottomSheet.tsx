/** 아래에서 올라오는 창. 바깥이나 뒤로 가기를 누르면 닫힌다 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';

export interface BottomSheetProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet({ title, isOpen, onClose, children }: BottomSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  if (!isOpen) return null;

  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Pressable accessible={false} onPress={onClose} className="absolute inset-0 bg-black/50" />
        <View
          accessibilityViewIsModal
          className="max-h-[80%] rounded-t-3xl bg-card pt-2"
          style={{ paddingBottom: insets.bottom + 8 }}
        >
          <View className="flex-row items-center justify-between pl-5 pr-2">
            <Text accessibilityRole="header" className="text-lg font-semibold text-foreground">
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('button.close')}
              onPress={onClose}
              className="h-12 w-12 items-center justify-center"
            >
              <Icon name="close" />
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}
