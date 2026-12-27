/** 프로필 입력 화면 (`/profile-setup`). 계정만 만들고 프로필을 저장하지 않은 회원에게만 열린다 */
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuthStore, useLogout } from '@/features/auth';
import { ProfileSetupForm } from '@/features/signup';
import { Button } from '@/shared/ui/Button';

export default function ProfileSetupPage() {
  return (
    <>
      <Stack.Screen options={{ headerRight: renderLogout }} />
      <ProfileSetupForm onSaved={enter} />
    </>
  );
}

/** 이 화면은 닫히고 홈이 열린다. 홈이 `isNewMember` 를 보고 사진 등록으로 보낸다 */
function enter() {
  useAuthStore.setState({ needsProfile: false, isNewMember: true });
}

const renderLogout = () => <LogoutButton />;

function LogoutButton() {
  const { t } = useTranslation();
  const logout = useLogout();
  return (
    <Button variant="ghost" size="sm" loading={logout.isPending} onPress={() => logout.mutate()}>
      {t('nav.logout')}
    </Button>
  );
}
