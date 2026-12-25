/**
 * 전역 이벤트 처리 (`shared/lib/eventBus.ts`)
 *
 * - 세션 만료 → 로그인 상태와 서버 데이터 캐시를 지운다 (로그인 화면 이동은 `src/app/_layout.tsx` 가 한다)
 * - PAGE 오류 → 오류 화면
 */
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '@/features/auth';
import { eventBus } from '@/shared/lib/eventBus';

export function AppEventListener() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const offExpired = eventBus.on('auth:sessionExpired', () => {
      useAuthStore.getState().signOut();
      queryClient.clear(); // 이전 사용자의 데이터가 다음 사용자에게 보이지 않게 한다
    });
    const offPage = eventBus.on('error:page', ({ message, traceId }) => {
      router.push({ pathname: '/error', params: { message, traceId: traceId ?? undefined } });
    });
    return () => {
      offExpired();
      offPage();
    };
  }, [router, queryClient]);

  return null;
}
