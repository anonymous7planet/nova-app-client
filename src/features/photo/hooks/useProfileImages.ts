import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileImageApi } from '../api/profileImageApi';

const PROFILE_IMAGES_KEY = ['profile-images', 'me'] as const;

/** 내 사진 목록 (노출 순서대로) */
export function useMyProfileImages() {
  return useQuery({ queryKey: PROFILE_IMAGES_KEY, queryFn: profileImageApi.list });
}

export function useUploadProfileImages() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: profileImageApi.replace,
    // 서버가 바뀐 목록을 돌려주므로 그대로 캐시에 넣는다
    onSuccess: (images) => queryClient.setQueryData(PROFILE_IMAGES_KEY, images),
  });
}
