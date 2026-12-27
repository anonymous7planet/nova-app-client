/**
 * 로그인 상태 (zustand 전역 상태)
 *
 * 비유: 앱 전체에서 하나만 있는 싱글톤 빈(`@Component`). 어느 컴포넌트에서나 꺼내 쓴다.
 *
 * - `user`: 화면에 보여 줄 사용자 정보. 앱을 다시 열어도 유지되도록 기기에 저장한다
 *   (nova-api 재발급 응답에는 사용자 정보가 없기 때문). 토큰은 여기에 넣지 않는다.
 * - `status`
 *   - `checking`: 앱 시작 직후, 로그인 상태 확인 중 (refresh token 으로 재발급 시도)
 *   - `authenticated`: 로그인됨
 *   - `unauthenticated`: 로그인 안 됨
 *
 * @example
 * const user = useAuthStore((s) => s.user);
 * const isLoggedIn = useAuthStore((s) => s.status === 'authenticated');
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { keyValueStorage, STORAGE_PREFIX } from '@/shared/storage';
import type { AuthUser } from './types';

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
  /** 방금 가입했는지. 홈이 한 번 확인하고 사진 등록 화면을 연다 (저장하지 않는다) */
  isNewMember: boolean;
  /** 계정만 있고 프로필이 없는지. true 면 프로필 입력 화면만 열린다 (저장하지 않고, 서버가 거절할 때마다 다시 켠다) */
  needsProfile: boolean;
  /** 로그인 성공 */
  signIn: (user: AuthUser) => void;
  /** 토큰 재발급 성공 (사용자 정보는 저장된 값을 그대로 쓴다) */
  markAuthenticated: () => void;
  /** 로그아웃·세션 만료 */
  signOut: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      status: 'checking',
      isNewMember: false,
      needsProfile: false,
      signIn: (user) => set({ user, status: 'authenticated' }),
      markAuthenticated: () => set({ status: 'authenticated' }),
      signOut: () =>
        set({ user: null, status: 'unauthenticated', isNewMember: false, needsProfile: false }),
    }),
    {
      name: `${STORAGE_PREFIX}auth.user`,
      storage: createJSONStorage(() => keyValueStorage),
      // status 는 저장하지 않는다 (앱을 열 때마다 다시 확인)
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
