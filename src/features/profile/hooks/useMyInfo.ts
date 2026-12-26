/**
 * 내 정보 조회·프로필 수정 훅
 *
 * @example
 * const { data: info, isPending } = useMyInfo();
 * const patch = usePatchProfile();
 * await patch.mutateAsync({ group: 'job', values });
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toProfilePatch, type ProfileFormValues, type ProfileGroup } from '@/features/signup';
import { profileApi } from '../api/profileApi';

/** 내 정보 캐시 키. 로그아웃하면 공통 로직이 캐시를 모두 지운다 */
export const myInfoKeys = {
  me: ['members', 'me'] as const,
};

/** 내 정보 (`GET /members/me`) */
export function useMyInfo() {
  return useQuery({ queryKey: myInfoKeys.me, queryFn: profileApi.getMe });
}

/** 프로필 묶음 하나 수정. 성공하면 서버가 준 새 내 정보로 캐시를 바꾼다 */
export function usePatchProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ group, values }: { group: ProfileGroup; values: ProfileFormValues }) =>
      profileApi.patch(toProfilePatch(group, values)),
    onSuccess: (info) => queryClient.setQueryData(myInfoKeys.me, info),
    meta: { skipGlobalErrorHandler: true },
  });
}
