/** 가입 승인 상태 화면 (`/approval`) */
import { ApprovalStatus, useApproval } from '@/features/account';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function ApprovalPage() {
  const query = useApproval();
  return (
    <Screen onRefresh={query.refetch}>
      <QueryView query={query}>{(approval) => <ApprovalStatus approval={approval} />}</QueryView>
    </Screen>
  );
}
