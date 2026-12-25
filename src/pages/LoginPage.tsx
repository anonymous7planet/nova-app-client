/** 로그인 화면 (`/login`). 로그인 전에도 언어·테마를 바꿀 수 있게 설정 버튼을 둔다. */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { LoginForm } from '@/features/auth';
import { env } from '@/shared/config/env';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen hasHeader={false} centered>
      <View className="items-center gap-1 py-4">
        <Text accessibilityRole="header" className="text-3xl font-bold text-primary">
          {env.appName}
        </Text>
        <Text className="text-base text-muted-foreground">{t('home.guest')}</Text>
      </View>
      <LoginForm />
      <Button variant="ghost" size="sm" onPress={() => router.push('/settings')}>
        {t('nav.settings')}
      </Button>
    </Screen>
  );
}
