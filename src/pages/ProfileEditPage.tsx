/** 프로필 수정 화면 (`/profile-edit`): 묶음 목록 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { missingItemsOf, toDatingService, useModes } from '@/features/account';
import { ProfileGroupList, useMyInfo } from '@/features/profile';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function ProfileEditPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ service?: string }>();
  const query = useMyInfo();
  const modes = useModes();
  const service = toDatingService(params.service, modes.data);
  // 묶음을 저장하고 돌아오면 남은 항목 수가 줄어야 한다
  useOnReturn(() => void modes.refetch());

  return (
    <Screen onRefresh={() => Promise.all([query.refetch(), modes.refetch()])}>
      <QueryView query={modes.isPending ? { ...query, data: undefined } : query}>
        {(info) => (
          <ProfileGroupList
            info={info}
            service={service}
            missingItems={modes.data && service ? missingItemsOf(modes.data, service) : []}
            onOpen={(group) =>
              router.push({
                pathname: '/profile-edit/[group]',
                params: { group, ...(params.service && { service: params.service }) },
              })
            }
          />
        )}
      </QueryView>
    </Screen>
  );
}
