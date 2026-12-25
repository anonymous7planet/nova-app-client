/** 프로필 수정 화면 (`/profile-edit`) */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ProfileEditForm, useMyInfo } from '@/features/profile';
import { QueryView } from '@/shared/ui/QueryView';
import { toast } from '@/shared/ui/toast/toastStore';

export default function ProfileEditPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const finish = () => {
    toast.success(t('profile.saved'));
    router.back();
  };
  return (
    <QueryView query={useMyInfo()}>
      {(info) => <ProfileEditForm info={info} onSaved={finish} />}
    </QueryView>
  );
}
