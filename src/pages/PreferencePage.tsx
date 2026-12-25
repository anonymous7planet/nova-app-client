/** 이상형 화면 (`/preference`) */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { PreferenceForm, usePreference } from '@/features/account';
import { QueryView } from '@/shared/ui/QueryView';
import { toast } from '@/shared/ui/toast/toastStore';

export default function PreferencePage() {
  const { t } = useTranslation('member');
  const router = useRouter();
  const finish = () => {
    toast.success(t('preference.saved'));
    router.back();
  };
  return (
    <QueryView query={usePreference()}>
      {(preference) => <PreferenceForm preference={preference} onSaved={finish} />}
    </QueryView>
  );
}
