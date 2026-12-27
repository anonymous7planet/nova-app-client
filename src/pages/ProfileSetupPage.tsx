/** 프로필 입력 화면 (`/profile-setup`). 계정만 만들고 프로필을 저장하지 않은 회원에게만 열린다 */
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuthStore, useLogout } from '@/features/auth';
import { ProfileSetupForm } from '@/features/signup';
import { Pressable, Text } from 'react-native';
import { Button } from '@/shared/ui/Button';

export default function ProfileSetupPage() {
  return (
    <>
      <Stack.Screen options={{ headerRight: renderLogout }} />
      <ProfileSetupForm onSaved={enter}>
        <WithdrawLink />
      </ProfileSetupForm>
    </>
  );
}

/** 이 화면은 닫히고 홈이 열린다. 홈이 `isNewMember` 를 보고 사진 등록으로 보낸다 */
function enter() {
  useAuthStore.setState({ needsProfile: false, isNewMember: true });
}

/** 저장 버튼보다 눈에 띄지 않게 작은 글씨로 둔다. 안내와 마지막 확인은 탈퇴 화면이 한다 */
function WithdrawLink() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push('/withdraw')}
      className="min-h-11 justify-center self-center px-4 active:opacity-60"
    >
      <Text className="text-sm text-muted-foreground underline">
        {t('account.withdraw.submit')}
      </Text>
    </Pressable>
  );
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
