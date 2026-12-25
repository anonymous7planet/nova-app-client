import type { QueryClient } from '@tanstack/react-query';

/**
 * 다른 회원이 나오는 조회(소개·친구·요청·채팅방·차단)의 캐시 키 앞부분.
 * 친구·차단·신고 하나가 여러 목록을 한꺼번에 바꾸므로 묶어서 다시 받는다.
 */
export const RELATION_KEY = 'relation';

/** @example onSettled: () => refreshRelations(queryClient) */
export function refreshRelations(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: [RELATION_KEY] });
}
