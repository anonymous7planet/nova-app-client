/** 사진 크게 보기 */
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Icon } from '@/shared/ui/Icon';

export function ImageViewer({ url, onClose }: { url: string | null; onClose: () => void }) {
  const { t } = useTranslation('chat');
  const { t: tCommon } = useTranslation();
  const insets = useSafeAreaInsets();
  if (!url) return null;

  return (
    <Modal
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black" style={{ paddingTop: insets.top }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tCommon('button.close')}
          onPress={onClose}
          className="h-12 w-12 items-center justify-center self-end"
        >
          <Icon name="close" className="text-white" />
        </Pressable>
        <AuthImage
          url={url}
          label={t('message.photo')}
          contentFit="contain"
          className="flex-1 bg-black"
        />
      </View>
    </Modal>
  );
}
