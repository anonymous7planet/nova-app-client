/** 로그인 화면 (`/login`). 로그인 전에도 공지를 보고 언어·테마를 바꿀 수 있다 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { LoginForm } from '@/features/auth';
import { DisplayBanners, DisplayPopups } from '@/features/display';
import { env } from '@/shared/config/env';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';

export default function LoginPage() {
  const { t } = useTranslation();
  const { t: tAuth } = useTranslation('auth');
  const { t: tSupport } = useTranslation('support');
  const router = useRouter();

  return (
    <>
      <Screen hasHeader={false} centered>
        <DisplayBanners />
        <View className="items-center gap-1 py-4">
          <Text accessibilityRole="header" className="text-3xl font-bold text-primary">
            {env.appName}
          </Text>
          <Text className="text-base text-muted-foreground">{t('home.guest')}</Text>
        </View>
        <LoginForm />
        <View className="items-center gap-2">
          <Button variant="ghost" size="sm" onPress={() => router.push('/reset-password')}>
            {tAuth('login.resetPassword')}
          </Button>
          <Text className="text-sm text-muted-foreground">{tAuth('signup.link.noAccount')}</Text>
        </View>
        <Button variant="outline" onPress={() => router.push('/signup')}>
          {t('nav.signup')}
        </Button>
        <View className="flex-row justify-center gap-2">
          <Button variant="ghost" size="sm" onPress={() => router.push('/notices')}>
            {tSupport('notice.title')}
          </Button>
          <Button variant="ghost" size="sm" onPress={() => router.push('/settings')}>
            {t('nav.settings')}
          </Button>
        </View>
      </Screen>
      <DisplayPopups />
    </>
  );
}
