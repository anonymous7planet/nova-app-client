/** 내 모드 화면 (`/modes`): 친구찾기와 소개팅/맞선 켜고 끄기 */
import { useRouter, type Href } from 'expo-router';
import { ModeForm, useModes, type RequiredPlace, type ServiceMode } from '@/features/account';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

const toHref = (place: RequiredPlace, service: ServiceMode): Href => {
  if (place === 'photos') return '/photos';
  // 아직 켜지 않은 서비스에 맞는 항목을 보여 주게 한다
  return {
    pathname: place === 'preference' ? '/preference' : '/profile-edit',
    params: { service },
  };
};

export default function ModesPage() {
  const router = useRouter();
  const query = useModes();
  // 모자란 항목을 채우고 돌아오면 목록에서 빠져야 한다
  useOnReturn(() => void query.refetch());
  return (
    <Screen onRefresh={query.refetch}>
      <QueryView query={query}>
        {(modes) => (
          <ModeForm
            modes={modes}
            onOpen={(place, service) => router.push(toHref(place, service))}
          />
        )}
      </QueryView>
    </Screen>
  );
}
