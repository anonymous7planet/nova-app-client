/**
 * 앱 시작점이자 화면 목록 (Expo Router)
 *
 * 비유: Spring MVC 의 `@RequestMapping` 목록 + Spring Security 의 `.authenticated()`.
 *
 * - `src/app` 의 파일 이름이 곧 주소다 (`me.tsx` → `/me`). 화면 내용은 `src/pages` 에 두고 여기서는 연결만 한다.
 * - `Stack.Protected`: 조건이 맞을 때만 열리는 화면 묶음. 로그인 상태가 바뀌면 `redirectTo` 화면으로 자동 이동한다.
 *   `redirectTo` 를 빼면 이름이 짧은 화면(error)이 대신 열리므로 꼭 적는다.
 *   그래서 로그인·로그아웃·세션 만료 코드에서 화면을 직접 옮기지 않는다.
 *
 * 새 화면 추가: `src/pages/XxxPage.tsx` → `src/app/xxx.tsx` 에서 내보내기 → 아래 목록에 한 줄 추가
 */
import '../global.css';
import { SplashScreen, Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { useAuthBootstrap } from '@/features/auth';
import { AppEventListener } from '@/providers/AppEventListener';
import { AppProviders } from '@/providers/AppProviders';
import { env } from '@/shared/config/env';
import { startThemeSync, useThemeColors } from '@/shared/theme';
import { Icon } from '@/shared/ui/Icon';
import { PageLoading } from '@/shared/ui/PageLoading';

// 로그인 상태를 확인하는 동안 시작 화면(로고)을 그대로 둔다
void SplashScreen.preventAutoHideAsync();
startThemeSync();

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
      <AppEventListener />
    </AppProviders>
  );
}

function RootNavigator() {
  const { t } = useTranslation();
  const status = useAuthBootstrap();
  const { colorScheme } = useColorScheme();
  const colors = useThemeColors();

  useEffect(() => {
    if (status !== 'checking') SplashScreen.hide();
  }, [status]);

  if (status === 'checking') return <PageLoading />;

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.foreground,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* 로그인해야 볼 수 있는 화면 */}
        <Stack.Protected guard={status === 'authenticated'} redirectTo="login">
          <Stack.Screen
            name="index"
            options={{ title: env.appName, headerRight: renderSettingsButton }}
          />
          <Stack.Screen name="me" options={{ title: t('me.title') }} />
        </Stack.Protected>

        {/* 로그인하지 않았을 때만 볼 수 있는 화면 */}
        <Stack.Protected guard={status === 'unauthenticated'} redirectTo="index">
          <Stack.Screen name="login" options={{ title: t('nav.login'), headerShown: false }} />
        </Stack.Protected>

        {/* 누구나 볼 수 있는 화면 */}
        <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
        <Stack.Screen name="error" options={{ title: t('error.title') }} />
        <Stack.Screen name="+not-found" options={{ title: '' }} />
      </Stack>
    </>
  );
}

function SettingsButton() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('nav.settings')}
      onPress={() => router.push('/settings')}
      className="h-12 w-12 items-center justify-center"
    >
      <Icon name="settings-outline" />
    </Pressable>
  );
}

// 화면을 다시 그릴 때마다 새 함수가 만들어지지 않게 밖에 둔다
const renderSettingsButton = () => <SettingsButton />;
