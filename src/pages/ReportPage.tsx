/** 회원 신고 화면 (`/report/{userUuid}`). 신고하면 그 회원을 더 볼 수 없어 홈으로 간다 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ReportForm } from '@/features/member';
import { Screen } from '@/shared/ui/Screen';

export default function ReportPage() {
  const router = useRouter();
  const { userUuid } = useLocalSearchParams<{ userUuid: string }>();
  return (
    <Screen>
      <ReportForm userUuid={userUuid} onDone={() => router.dismissTo('/')} />
    </Screen>
  );
}
