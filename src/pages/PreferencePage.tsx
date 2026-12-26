/** 내 이상형 화면 (`/preference`): 묶음 목록 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PreferenceGroupList, toDatingService, useModes, usePreference } from '@/features/account';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function PreferencePage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ service?: string }>();
  const query = usePreference();
  const modes = useModes();
  useOnReturn(() => void modes.refetch());
  const isRequired = modes.data?.requirements.some(({ missingItems }) =>
    missingItems.includes('PREFERENCE'),
  );
  return (
    <Screen>
      {/* 보여 줄 조건이 모드에 따라 달라 모드를 안 뒤에 그린다 */}
      <QueryView query={modes.isPending ? { ...query, data: undefined } : query}>
        {(preference) => (
          <PreferenceGroupList
            preference={preference}
            service={toDatingService(params.service, modes.data)}
            isRequired={isRequired ?? false}
            onOpen={(group) =>
              router.push({
                pathname: '/preference/[group]',
                params: { group, ...(params.service && { service: params.service }) },
              })
            }
            onCleared={() => void modes.refetch()}
          />
        )}
      </QueryView>
    </Screen>
  );
}
