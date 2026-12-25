/** 비밀번호 찾기 화면 (`/reset-password`): 이메일 → 인증번호와 새 비밀번호 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ResetCodeRequestForm, ResetPasswordForm } from '@/features/recovery';
import { Screen } from '@/shared/ui/Screen';
import { toast } from '@/shared/ui/toast/toastStore';

export default function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);

  const finish = () => {
    toast.success(t('resetPassword.done'));
    router.dismissTo('/login');
  };

  return (
    <Screen>
      {email === null ? (
        <ResetCodeRequestForm onSent={setEmail} />
      ) : (
        <ResetPasswordForm email={email} onDone={finish} onChangeEmail={() => setEmail(null)} />
      )}
    </Screen>
  );
}
