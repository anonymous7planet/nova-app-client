/** 설정 화면 (`/settings`, 로그인하지 않아도 볼 수 있다): 언어, 화면 테마, 앱 정보 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { ThemeSettings } from '@/features/settings';
import { env } from '@/shared/config/env';
import { Card } from '@/shared/ui/Card';
import { LanguageSelect } from '@/shared/ui/LanguageSelect';
import { Screen } from '@/shared/ui/Screen';

export default function SettingsPage() {
  const { t } = useTranslation();

  return (
    <Screen>
      <Card title={t('settings.language')}>
        <LanguageSelect />
      </Card>
      <Card title={t('settings.theme.title')}>
        <ThemeSettings />
      </Card>
      <Card title={t('settings.appInfo.title')} className="gap-2">
        <InfoRow label={t('settings.appInfo.name')} value={env.appName} />
        <InfoRow label={t('settings.appInfo.version')} value={`v${env.appVersion}`} />
      </Card>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-4">
      <Text className="text-sm text-muted-foreground">{label}</Text>
      <Text className="text-sm text-foreground">{value}</Text>
    </View>
  );
}
