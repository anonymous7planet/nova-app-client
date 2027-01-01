/** 회원 신고 화면 (`/report/{userUuid}`). 신고하면 그 회원을 더 볼 수 없어, 채팅방에서 왔으면 채팅 목록으로, 아니면 홈으로 간다 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ReportForm } from '@/features/member';
import { Screen } from '@/shared/ui/Screen';

export default function ReportPage() {
  const router = useRouter();
  const { userUuid, from } = useLocalSearchParams<{ userUuid: string; from?: string }>();
  return (
    <Screen>
      <ReportForm
        userUuid={userUuid}
        onShowRules={() => router.push('/sanctions')}
        onDone={() => router.dismissTo(from === 'chat' ? '/chats' : '/')}
      />
    </Screen>
  );
}
