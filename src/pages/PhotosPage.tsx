/** 내 사진 화면 (`/photos`): 지금 사진 보기와 새로 올리기. 가입 직후에도 열린다 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useModes } from '@/features/account';
import { PhotoStrip, ProfileImageUploader } from '@/features/photo';
import { Screen } from '@/shared/ui/Screen';
import { toast } from '@/shared/ui/toast/toastStore';

export default function PhotosPage() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  // 확인하지 못했으면 1장부터 받고 서버 판단에 맡긴다
  const isDatingEnabled = useModes().data?.datingEnabled ?? false;

  const finish = () => {
    toast.success(t('photo.uploaded'));
    router.back();
  };

  return (
    <Screen>
      <View className="gap-2">
        <Text className="text-base font-semibold text-foreground">{t('photo.current')}</Text>
        <PhotoStrip />
      </View>
      <Text className="text-sm text-muted-foreground">{t('photo.replaceHint')}</Text>
      <ProfileImageUploader isDatingEnabled={isDatingEnabled} onUploaded={finish} />
    </Screen>
  );
}
