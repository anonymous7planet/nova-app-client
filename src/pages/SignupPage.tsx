/** 회원가입 화면 (`/signup`). 정원이나 오늘 인원이 찼으면 폼 대신 마감 안내를 보여 준다 */
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { signInWithResponse, useAuthStore, type LoginResponse } from '@/features/auth';
import {
  profileDraft,
  SignupForm,
  signupClosedReason,
  useSignupAvailability,
  type ProfileDraft,
} from '@/features/signup';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PageLoading } from '@/shared/ui/PageLoading';
import { Screen } from '@/shared/ui/Screen';

export default function SignupPage() {
  const { t } = useTranslation('auth');
  const availability = useSignupAvailability();
  if (availability.isPending) return <PageLoading />;

  // 확인하지 못했으면 폼을 연다. 마감이면 서버가 거절한다
  const closedReason = signupClosedReason(availability.data);
  if (closedReason) {
    return (
      <Screen centered>
        <Text
          accessibilityRole="header"
          className="text-center text-xl font-semibold text-foreground"
        >
          {t(`signup.limit.${closedReason}.title`)}
        </Text>
        <EmptyState
          icon="calendar-outline"
          message={t(`signup.limit.${closedReason}.description`)}
        />
      </Screen>
    );
  }

  return <SignupForm onSignedUp={enter} />;
}

/**
 * 로그인 상태가 되면 이 화면은 닫힌다.
 * - 프로필까지 저장했으면 홈이 열린다. 홈이 `isNewMember` 를 보고 사진 등록으로 보낸다
 * - 저장하지 못했으면 프로필 입력 화면이 열려 이어서 저장한다
 */
function enter(response: LoginResponse, unsaved?: ProfileDraft) {
  if (unsaved) profileDraft.save(unsaved);
  useAuthStore.setState({ needsProfile: !!unsaved, isNewMember: !unsaved });
  signInWithResponse(response);
}
