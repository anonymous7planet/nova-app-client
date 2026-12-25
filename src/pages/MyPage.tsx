/**
 * 내 정보 화면 (`/me`, 로그인 필요)
 *
 * - 기본 정보: 로그인 응답으로 받은 이름·이메일·성별
 * - 로그인 관리: 이 기기 로그아웃, 모든 기기 로그아웃(확인 창)
 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { GenderCode, useAuthStore, useLogout, useLogoutAll } from '@/features/auth';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { Screen } from '@/shared/ui/Screen';

export default function MyPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const logoutAll = useLogoutAll();
  const gender = GenderCode.fromCode(user?.gender);

  const confirmLogoutAll = async () => {
    const isConfirmed = await dialog.confirm({
      title: t('me.logoutAllConfirmTitle'),
      message: t('me.logoutAllConfirmMessage'),
    });
    if (isConfirmed) logoutAll.mutate();
  };

  return (
    <Screen>
      <Card title={t('me.profile')} className="gap-1">
        <Text className="text-lg font-semibold text-foreground">{user?.name}</Text>
        <Text className="text-sm text-muted-foreground">{user?.email}</Text>
        <Text className="text-sm text-muted-foreground">
          {t('me.gender')}: {gender ? t(gender.labelKey) : '-'}
        </Text>
      </Card>

      <Card title={t('me.security')}>
        <View className="gap-2">
          <Text className="text-sm text-muted-foreground">{t('me.logoutDesc')}</Text>
          <Button variant="outline" loading={logout.isPending} onPress={() => logout.mutate()}>
            {t('nav.logout')}
          </Button>
        </View>
        <View className="mt-4 gap-2 border-t border-border pt-4">
          <Text className="text-sm text-muted-foreground">{t('me.logoutAllDesc')}</Text>
          <Button
            variant="danger"
            loading={logoutAll.isPending}
            onPress={() => void confirmLogoutAll()}
          >
            {t('me.logoutAll')}
          </Button>
        </View>
      </Card>
    </Screen>
  );
}
