/** 설정 화면 (`/settings`, 로그인하지 않아도 볼 수 있다): 언어, 테마, 앱 정보 + 로그인했으면 계정 설정 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { AgreementSettings } from '@/features/account';
import { useAuthStore, useLogoutAll } from '@/features/auth';
import { NotificationSettings } from '@/features/notification';
import { useMyInfo } from '@/features/profile';
import { ThemeSettings } from '@/features/settings';
import { env } from '@/shared/config/env';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { InfoRow } from '@/shared/ui/InfoRow';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';
import { ListItem } from '@/shared/ui/ListItem';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function SettingsPage() {
  const { t } = useTranslation();
  const isLoggedIn = useAuthStore((s) => s.status === 'authenticated');

  return (
    <Screen>
      <Card title={t('settings.language')}>
        <LanguageSelect />
      </Card>
      <Card title={t('settings.theme.title')}>
        <ThemeSettings />
      </Card>
      {isLoggedIn && <AccountSettings />}
      <Card title={t('settings.appInfo.title')}>
        <InfoRow label={t('settings.appInfo.name')} value={env.appName} />
        <InfoRow label={t('settings.appInfo.version')} value={`v${env.appVersion}`} />
      </Card>
    </Screen>
  );
}

function AccountSettings() {
  const { t } = useTranslation();
  const router = useRouter();
  const myInfo = useMyInfo();
  const logoutAll = useLogoutAll();

  const confirmLogoutAll = async () => {
    const isConfirmed = await dialog.confirm({
      title: t('me.logoutAllConfirmTitle'),
      message: t('me.logoutAllConfirmMessage'),
    });
    if (isConfirmed) logoutAll.mutate();
  };

  return (
    <>
      <Card title={t('settings.notifications.title')}>
        <NotificationSettings />
      </Card>
      <Card title={t('settings.agreements.title')}>
        <QueryView query={myInfo}>
          {({ account }) => <AgreementSettings agreements={account.agreements} />}
        </QueryView>
      </Card>
      <Card title={t('me.security')}>
        {/* 소셜 로그인 계정에는 비밀번호가 없다 */}
        {myInfo.data?.account.loginProvider === 'LOCAL' && (
          <ListItem
            icon="key-outline"
            label={t('account.password.title')}
            onPress={() => router.push('/password')}
          />
        )}
        <ListItem
          icon="log-out-outline"
          label={t('me.logoutAll')}
          onPress={() => void confirmLogoutAll()}
        />
        <ListItem
          icon="person-remove-outline"
          label={t('account.withdraw.title')}
          onPress={() => router.push('/withdraw')}
        />
      </Card>
    </>
  );
}
