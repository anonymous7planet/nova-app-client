import { renderHook, waitFor } from '@testing-library/react-native';
import { http as mock, HttpResponse } from 'msw';
import { tokenStore } from '@/shared/auth/tokenStore';
import { API } from '@/test/msw/handlers';
import { fail, tokenInfo } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { useAuthStore } from '../model/authStore';
import { useAuthBootstrap } from './useAuthBootstrap';

describe('useAuthBootstrap: 앱을 다시 열 때 로그인 상태 복원', () => {
  const user = { email: 'user@nova.com', name: '홍길동', gender: null };
  beforeEach(() => useAuthStore.setState({ user, status: 'checking' }));

  it('refresh token 이 없으면 로그인 안 됨', async () => {
    await renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'));
  });

  it('refresh token 으로 재발급에 성공하면 로그인됨', async () => {
    tokenStore.setTokens(tokenInfo('saved'));
    await renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'));
    expect(tokenStore.getAccessToken()).toBe('access-refreshed');
  });

  it('재발급에 실패하면 토큰을 지우고 로그인 안 됨', async () => {
    tokenStore.setTokens(tokenInfo('saved'));
    server.use(
      mock.post(API('/api/auth/v1/token/refresh'), () =>
        HttpResponse.json(fail({ code: 'AUTH-401-03' }), { status: 401 }),
      ),
    );
    await renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'));
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('연결이 끊겨 재발급에 실패하면 로그인을 유지한다', async () => {
    tokenStore.setTokens(tokenInfo('saved'));
    server.use(mock.post(API('/api/auth/v1/token/refresh'), () => HttpResponse.error()));
    await renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'));
    expect(tokenStore.getRefreshToken()).toBe('refresh-saved');
  });

  it('토큰은 있는데 사용자 정보가 없으면(iOS 재설치) 토큰을 지우고 로그인 안 됨', async () => {
    useAuthStore.setState({ user: null });
    tokenStore.setTokens(tokenInfo('saved'));
    await renderHook(() => useAuthBootstrap());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'));
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});
