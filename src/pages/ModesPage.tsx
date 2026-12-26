/** 내 모드 화면 (`/modes`): 친구찾기와 소개팅/맞선 켜고 끄기 */
import { ModeForm, useModes } from '@/features/account';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function ModesPage() {
  const query = useModes();
  return (
    <Screen onRefresh={query.refetch}>
      <QueryView query={query}>{(modes) => <ModeForm modes={modes} />}</QueryView>
    </Screen>
  );
}
