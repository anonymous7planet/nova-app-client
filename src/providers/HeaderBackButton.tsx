/**
 * 상단 바의 뒤로가기. 이전 화면이 있으면 거기로, 없으면 한 단계 위 화면으로 간다.
 *
 * 라우터의 기본 버튼은 이전 화면이 없으면 사라져서, 모든 화면에 이 버튼을 대신 둔다.
 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { useAuthStore } from '@/features/auth';
import { Icon } from '@/shared/ui/Icon';
import { PARENT_ROUTES } from './parentRoute';

export interface HeaderBackButtonProps {
  /** `src/app` 의 파일 이름 (`profile-edit/[group]`) */
  routeName: string;
  params?: object;
}

export function HeaderBackButton({ routeName, params }: HeaderBackButtonProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const isLoggedIn = useAuthStore((s) => s.status === 'authenticated');
  const needsProfile = useAuthStore((s) => s.needsProfile);
  const parent = PARENT_ROUTES[routeName];
  if (!parent) return null;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.dismissTo(parent({ ...params }, { isLoggedIn, needsProfile }));
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('button.back')}
      onPress={goBack}
      className="mr-1 h-12 w-12 items-center justify-center active:opacity-60"
    >
      <Icon name="chevron-back" />
    </Pressable>
  );
}
