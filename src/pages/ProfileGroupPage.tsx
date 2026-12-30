/** 프로필 묶음 수정 화면 (`/profile-edit/{group}`) */
import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { toDatingService, useModes } from '@/features/account';
import { PROFILE_SECTIONS, ProfileGroupForm, toView, useMyInfo } from '@/features/profile';
import { QueryView } from '@/shared/ui/QueryView';
import { toast } from '@/shared/ui/toast/toastStore';

export default function ProfileGroupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ group: string; service?: string }>();
  const query = useMyInfo();
  const modes = useModes();
  const service = toDatingService(params.service, modes.data);
  const section = PROFILE_SECTIONS.find((name) => name === params.group);
  if (!section) return <Redirect href="/profile-edit" />;

  // 주소로 바로 열어 이전 화면이 없으면 목록으로 간다
  const leave = () => (router.canGoBack() ? router.back() : router.dismissTo('/profile-edit'));
  const finish = () => {
    toast.success(t('profile.saved'));
    leave();
  };
  return (
    <>
      <Stack.Screen options={{ title: t(`profile.group.${toView(section, service)}`) }} />
      {/* 필수 칸이 모드에 따라 달라 모드를 안 뒤에 폼을 연다 */}
      <QueryView query={modes.isPending ? { ...query, data: undefined } : query}>
        {(info) => (
          <ProfileGroupForm
            section={section}
            info={info}
            service={service}
            onSaved={finish}
            onCancel={leave}
          />
        )}
      </QueryView>
    </>
  );
}
