/**
 * 앱 시작점이자 화면 목록 (Expo Router)
 *
 * 비유: Spring MVC 의 `@RequestMapping` 목록 + Spring Security 의 `.authenticated()`.
 *
 * - `src/app` 의 파일 이름이 곧 주소다 (`photos.tsx` → `/photos`). 화면 내용은 `src/pages` 에 두고 여기서는 연결만 한다.
 * - `(tabs)` 처럼 괄호로 묶은 폴더 이름은 주소에 나오지 않는다 (`(tabs)/me.tsx` → `/me`).
 * - `Stack.Protected`: 조건이 맞을 때만 열리는 화면 묶음. 로그인 상태가 바뀌면 `redirectTo` 화면으로 자동 이동한다.
 *   `redirectTo` 를 빼면 이름이 짧은 화면(error)이 대신 열리므로 꼭 적는다.
 *   그래서 로그인·로그아웃·세션 만료 코드에서 화면을 직접 옮기지 않는다.
 *
 * 새 화면 추가: `src/pages/XxxPage.tsx` → `src/app/xxx.tsx` 에서 내보내기 → 아래 목록에 한 줄 추가
 *   → 뒤로가기가 갈 위 화면을 `src/providers/parentRoute.ts` 에 추가
 */
import '../global.css';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthBootstrap, useAuthStore } from '@/features/auth';
import { AppEventListener } from '@/providers/AppEventListener';
import { AppProviders } from '@/providers/AppProviders';
import { ChatSignalListener } from '@/providers/ChatSignalListener';
import { HeaderBackButton } from '@/providers/HeaderBackButton';
import { startThemeSync, useThemeColors } from '@/shared/theme';
import { PageLoading } from '@/shared/ui/PageLoading';

// 로그인 상태를 확인하는 동안 시작 화면(로고)을 그대로 둔다
void SplashScreen.preventAutoHideAsync();
startThemeSync();

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
      <AppEventListener />
      <ChatSignalListener />
    </AppProviders>
  );
}

// 라우터가 이 함수를 일반 함수로 부르므로, 훅은 HeaderBackButton 안에서만 쓴다
const renderBackButton = (routeName: string, params?: object) => () => (
  <HeaderBackButton routeName={routeName} params={params} />
);

function RootNavigator() {
  const { t } = useTranslation();
  const { t: tAuth } = useTranslation('auth');
  const { t: tMember } = useTranslation('member');
  const { t: tSupport } = useTranslation('support');
  const status = useAuthBootstrap();
  const needsProfile = useAuthStore((s) => s.needsProfile);
  const { colorScheme } = useColorScheme();
  const colors = useThemeColors();

  useEffect(() => {
    if (status !== 'checking') SplashScreen.hide();
  }, [status]);

  if (status === 'checking') return <PageLoading />;
  const isLoggedIn = status === 'authenticated';
  const memberHome = needsProfile ? 'profile-setup' : '(tabs)';

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.foreground,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          headerLeft: renderBackButton(route.name, route.params),
        })}
      >
        {/* 로그인하고 프로필까지 저장해야 볼 수 있는 화면 */}
        <Stack.Protected
          guard={isLoggedIn && !needsProfile}
          redirectTo={isLoggedIn ? 'profile-setup' : 'login'}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="members/[userUuid]" options={{ title: tMember('profile.title') }} />
          <Stack.Screen name="report/[userUuid]" options={{ title: tMember('report.title') }} />
          <Stack.Screen name="chats/[roomId]" options={{ title: '' }} />
          <Stack.Screen name="notifications" options={{ title: tSupport('notification.title') }} />
          <Stack.Screen name="profile-edit/index" options={{ title: t('profile.title') }} />
          <Stack.Screen name="profile-edit/[group]" options={{ title: '' }} />
          <Stack.Screen name="photos" options={{ title: tAuth('photo.title') }} />
          <Stack.Screen name="preference/index" options={{ title: tMember('preference.mine') }} />
          <Stack.Screen name="preference/[group]" options={{ title: '' }} />
          <Stack.Screen name="modes" options={{ title: tMember('mode.title') }} />
          <Stack.Screen
            name="survey"
            options={{ title: tMember('survey.title'), presentation: 'modal' }}
          />
          <Stack.Screen name="survey-answers" options={{ title: tMember('survey.myAnswers') }} />
          <Stack.Screen name="approval" options={{ title: tMember('approval.title') }} />
          <Stack.Screen name="sanctions" options={{ title: tMember('sanction.title') }} />
          <Stack.Screen name="blocks" options={{ title: tMember('block.title') }} />
          <Stack.Screen name="password" options={{ title: t('account.password.title') }} />
          <Stack.Screen name="inquiries/index" options={{ title: tSupport('inquiry.title') }} />
          <Stack.Screen name="inquiries/new" options={{ title: tSupport('inquiry.write') }} />
          <Stack.Screen
            name="inquiries/[inquiryId]"
            options={{ title: tSupport('inquiry.detail') }}
          />
        </Stack.Protected>

        {/* 계정만 만들고 프로필을 저장하지 않은 회원의 화면 */}
        <Stack.Protected
          guard={isLoggedIn && needsProfile}
          redirectTo={isLoggedIn ? '(tabs)' : 'login'}
        >
          <Stack.Screen name="profile-setup" options={{ title: tAuth('profileSetup.title') }} />
        </Stack.Protected>

        {/* 프로필이 없어도 로그인만 하면 볼 수 있는 화면 */}
        <Stack.Protected guard={isLoggedIn} redirectTo="login">
          <Stack.Screen name="withdraw" options={{ title: t('account.withdraw.title') }} />
        </Stack.Protected>

        {/* 로그인하지 않았을 때만 볼 수 있는 화면 */}
        <Stack.Protected guard={!isLoggedIn} redirectTo={memberHome}>
          <Stack.Screen name="login" options={{ title: t('nav.login'), headerShown: false }} />
          <Stack.Screen name="signup" options={{ title: t('nav.signup') }} />
          <Stack.Screen name="reset-password" options={{ title: tAuth('resetPassword.title') }} />
        </Stack.Protected>

        {/* 누구나 볼 수 있는 화면 */}
        <Stack.Screen name="notices/index" options={{ title: tSupport('notice.title') }} />
        <Stack.Screen name="notices/[noticeId]" options={{ title: tSupport('notice.title') }} />
        <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
        <Stack.Screen name="error" options={{ title: t('error.title') }} />
        <Stack.Screen name="+not-found" options={{ title: '' }} />
      </Stack>
    </>
  );
}
