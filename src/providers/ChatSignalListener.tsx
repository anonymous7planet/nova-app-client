/** 로그인하고 가입 승인된 회원이면 채팅 신호를 받는다. 승인 전에는 서버가 연결을 거절한다 */
import { useIsApproved } from '@/features/account';
import { useAuthStore } from '@/features/auth';
import { useChatSignals } from '@/features/chat';

export function ChatSignalListener() {
  const isLoggedIn = useAuthStore((s) => s.status === 'authenticated');
  return isLoggedIn ? <MemberChatSignals /> : null;
}

function MemberChatSignals() {
  useChatSignals(useIsApproved());
  return null;
}
