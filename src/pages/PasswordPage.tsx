/** 비밀번호 변경 화면 (`/password`) */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { PasswordChangeForm } from '@/features/account';
import { Screen } from '@/shared/ui/Screen';
import { toast } from '@/shared/ui/toast/toastStore';

export default function PasswordPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const finish = () => {
    toast.success(t('account.password.done'));
    router.back();
  };
  return (
    <Screen>
      <PasswordChangeForm onChanged={finish} />
    </Screen>
  );
}
