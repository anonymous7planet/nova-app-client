/**
 * 앱을 열 때 로그인 상태를 복원한다.
 *
 * access token 은 메모리에만 있어 앱을 끄면 사라진다. 그래서 refresh token 으로 한 번 재발급을 시도한다.
 *
 * 1. refresh token 이나 사용자 정보가 없음 → 로그인 안 됨
 *    (iOS 는 앱을 지웠다 다시 깔아도 Keychain 의 토큰이 남는다. 이때 사용자 정보는 없으므로 새로 로그인하게 한다)
 * 2. 재발급 성공 → 로그인됨
 * 3. 서버가 재발급을 거절 → 토큰 지우고 로그인 안 됨
 * 4. 연결 문제로 실패 → 로그인 유지. 다음 API 요청 때 다시 재발급한다 (`shared/api/client.ts`)
 */
import { useEffect } from 'react';
import { isTemporaryStatus } from '@/shared/api/errorCodes';
import { NovaApiError } from '@/shared/api/NovaApiError';
import { refreshTokens } from '@/shared/auth/tokenRefresher';
import { tokenStore } from '@/shared/auth/tokenStore';
import { useAuthStore } from '../model/authStore';

export function useAuthBootstrap() {
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    if (status !== 'checking') return;
    const { user, markAuthenticated, signOut } = useAuthStore.getState();
    const endSession = () => {
      tokenStore.clear();
      signOut();
    };

    if (!user || !tokenStore.getRefreshToken()) {
      endSession();
      return;
    }
    refreshTokens().then(markAuthenticated, (error: unknown) => {
      if (isTemporaryStatus(NovaApiError.from(error).status)) markAuthenticated();
      else endSession();
    });
  }, [status]);

  return status;
}
