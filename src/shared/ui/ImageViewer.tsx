/** 사진 크게 보기 */
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthImage } from './AuthImage';
import { Icon } from './Icon';

export interface ImageViewerProps {
  /** 없으면 닫혀 있다 */
  url: string | null;
  /** 화면 낭독기가 읽을 설명 */
  label: string;
  onClose: () => void;
}

export function ImageViewer({ url, label, onClose }: ImageViewerProps) {
  const { t } = useTranslation();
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
          accessibilityLabel={t('button.close')}
          onPress={onClose}
          className="h-12 w-12 items-center justify-center self-end"
        >
          <Icon name="close" className="text-white" />
        </Pressable>
        <AuthImage url={url} label={label} contentFit="contain" className="flex-1 bg-black" />
      </View>
    </Modal>
  );
}
