/** 이용 서비스 화면 (`/service-mode`) */
import { ServiceModeForm, useServiceMode } from '@/features/account';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function ServiceModePage() {
  const query = useServiceMode();
  return (
    <Screen onRefresh={query.refetch}>
      <QueryView query={query}>{(info) => <ServiceModeForm info={info} />}</QueryView>
    </Screen>
  );
}
