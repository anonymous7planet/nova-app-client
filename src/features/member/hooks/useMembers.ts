import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { refreshRelations, RELATION_KEY } from '@/shared/api/queryKeys';
import { memberApi } from '../api/memberApi';
import type { ReportFormValues } from '../model/report';
import type { FriendRequestDirection } from '../model/types';

export function useRecommendations() {
  return useQuery({
    queryKey: [RELATION_KEY, 'recommendations'],
    queryFn: memberApi.recommendations,
  });
}

export function useMemberProfile(userUuid: string) {
  return useQuery({
    queryKey: [RELATION_KEY, 'profile', userUuid],
    queryFn: () => memberApi.profile(userUuid),
    // 볼 수 없는 회원(404)은 화면에 이유를 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useFriends() {
  return useQuery({ queryKey: [RELATION_KEY, 'friends'], queryFn: memberApi.friends });
}

export function useFriendRequests(direction: FriendRequestDirection, enabled = true) {
  return useQuery({
    queryKey: [RELATION_KEY, 'friend-requests', direction],
    queryFn: () => memberApi.friendRequests(direction),
    enabled,
  });
}

export function useBlocks() {
  return useQuery({ queryKey: [RELATION_KEY, 'blocks'], queryFn: memberApi.blocks });
}

/**
 * 관계를 바꾸는 요청. 실패해도 목록을 다시 받는다:
 * 상대가 먼저 답했거나 기간이 지나 화면이 옛 상태일 수 있기 때문이다.
 */
function useRelationMutation<V, R>(mutationFn: (variables: V) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSettled: () => refreshRelations(queryClient) });
}

export const useRequestFriend = () => useRelationMutation(memberApi.requestFriend);
export const useAcceptRequest = () => useRelationMutation(memberApi.acceptRequest);
export const useRejectRequest = () => useRelationMutation(memberApi.rejectRequest);
export const useCancelRequest = () => useRelationMutation(memberApi.cancelRequest);
export const useRemoveFriend = () => useRelationMutation(memberApi.removeFriend);
export const useBlockMember = () => useRelationMutation(memberApi.block);
export const useUnblockMember = () => useRelationMutation(memberApi.unblock);

export function useReportMember(userUuid: string) {
  return useRelationMutation((values: ReportFormValues) => memberApi.report(userUuid, values));
}
