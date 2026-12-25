/**
 * 승인된 회원에게만 내용을 보여 주고, 아니면 승인 상태를 대신 보여 준다.
 *
 * 승인 전에는 소개·친구·채팅 API 가 모두 403 이다. 먼저 막아 두면 탭을 누를 때마다 오류가 나지 않는다.
 */
import type { ReactNode } from 'react';
import { PageLoading } from '@/shared/ui/PageLoading';
import { Screen } from '@/shared/ui/Screen';
import { useApproval } from '../hooks/useAccount';
import { ApprovalStatus } from './ApprovalStatus';

export function ApprovalGate({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = useApproval();
  if (isPending) return <PageLoading />;
  // 확인에 실패했으면 막지 않는다. 승인 전이면 서버가 거절한다
  if (!data || data.approval === 'APPROVED') return children;
  return (
    <Screen hasTabBar onRefresh={refetch}>
      <ApprovalStatus approval={data} />
    </Screen>
  );
}
