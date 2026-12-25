/** 내 제재 내역 화면 (`/sanctions`) */
import { SanctionList, useSanctions } from '@/features/account';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function SanctionsPage() {
  const query = useSanctions();
  return (
    <Screen onRefresh={query.refetch}>
      <QueryView query={query}>{(data) => <SanctionList {...data} />}</QueryView>
    </Screen>
  );
}
