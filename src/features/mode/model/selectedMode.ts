/** 친구·채팅 화면이 함께 쓰는 "지금 보고 있는 모드". 앱을 다시 열면 처음 모드로 돌아간다 */
import { create } from 'zustand';
import { useAuthStore } from '@/features/auth';
import type { MemberMode } from '@/shared/api/codes';

export const useSelectedMode = create<{ mode: MemberMode | null }>(() => ({ mode: null }));

export function selectMode(mode: MemberMode): void {
  useSelectedMode.setState({ mode });
}

// 같은 기기에서 다른 회원이 로그인해도 앞 사람이 고른 모드가 남지 않게 한다
useAuthStore.subscribe(({ user }) => {
  if (!user) useSelectedMode.setState({ mode: null });
});
