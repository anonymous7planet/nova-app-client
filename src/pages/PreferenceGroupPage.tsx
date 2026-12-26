/** 이상형 묶음 수정 화면 (`/preference/{group}`) */
import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import {
  PreferenceGroupForm,
  preferenceGroupName,
  preferenceGroupsOf,
  toDatingService,
  useModes,
  usePreference,
} from '@/features/account';
import { QueryView } from '@/shared/ui/QueryView';
import { toast } from '@/shared/ui/toast/toastStore';

export default function PreferenceGroupPage() {
  const { t } = useTranslation('member');
  const router = useRouter();
  const params = useLocalSearchParams<{ group: string; service?: string }>();
  const query = usePreference();
  const modes = useModes();
  const service = toDatingService(params.service, modes.data);
  const group = preferenceGroupsOf(service).find((name) => name === params.group);
  if (!group) return <Redirect href="/preference" />;

  const finish = () => {
    toast.success(t('preference.saved'));
    router.back();
  };
  return (
    <>
      <Stack.Screen
        options={{ title: t(`preference.group.${preferenceGroupName(group, service)}`) }}
      />
      <QueryView query={modes.isPending ? { ...query, data: undefined } : query}>
        {(preference) => (
          <PreferenceGroupForm
            group={group}
            preference={preference}
            service={service}
            onSaved={finish}
          />
        )}
      </QueryView>
    </>
  );
}
