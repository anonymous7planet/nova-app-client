/** 앱 전체 흐름: 로그인 상태에 따라 열리는 화면이 바뀌는지 검사한다 (`src/app/_layout.tsx`) */
import { act, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { tokenStore } from '@/shared/auth/tokenStore';
import { useAuthStore } from '@/features/auth';
import { eventBus } from '@/shared/lib/eventBus';
import { tokenInfo } from './msw/fixtures';

const user = { email: 'user@nova.com', name: '홍길동', gender: 'M' } as const;

async function openApp(isLoggedIn: boolean) {
  useAuthStore.setState({ user: isLoggedIn ? user : null, status: 'checking' });
  if (isLoggedIn) tokenStore.setTokens(tokenInfo('saved'));
  await renderRouter('./src/app', { initialUrl: '/' });
}

describe('앱 화면 이동', () => {
  it('로그인하지 않았으면 로그인 화면이 열린다', async () => {
    await openApp(false);
    expect(await screen.findByLabelText('이메일')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
  });

  it('저장된 토큰이 있으면 홈이 열리고, 세션이 끝나면 로그인 화면으로 간다', async () => {
    await openApp(true);
    expect(await screen.findByText('홍길동님, 환영합니다')).toBeOnTheScreen();

    await act(() => eventBus.emit('auth:sessionExpired', {}));
    await waitFor(() => expect(screen).toHavePathname('/login'));
  });

  it('PAGE 오류면 오류 화면에 문구와 문의 번호를 보여 준다', async () => {
    await openApp(true);
    await screen.findByText('홍길동님, 환영합니다');
    await act(() => eventBus.emit('error:page', { message: '점검 중입니다', traceId: 'abc' }));
    expect(await screen.findByText('점검 중입니다')).toBeOnTheScreen();
    expect(screen.getByText('문의 번호: abc')).toBeOnTheScreen();
  });
});
