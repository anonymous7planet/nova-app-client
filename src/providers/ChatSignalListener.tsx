/** 로그인하고 가입 승인된 회원이면 채팅 신호를 받는다. 승인 전이거나 프로필이 없으면 서버가 거절한다 */
import { useIsApproved } from '@/features/account';
import { useAuthStore } from '@/features/auth';
import { useChatSignals } from '@/features/chat';

export function ChatSignalListener() {
  const isMember = useAuthStore((s) => s.status === 'authenticated' && !s.needsProfile);
  return isMember ? <MemberChatSignals /> : null;
}

function MemberChatSignals() {
  useChatSignals(useIsApproved());
  return null;
}
