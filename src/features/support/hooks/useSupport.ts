import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NovaPagingResponse } from '@/shared/api/types';
import { supportApi } from '../api/supportApi';

const INQUIRIES_KEY = ['inquiries'] as const;

/** 페이지 번호로 이어 받는 목록 공통 설정 */
const paging = {
  initialPageParam: 0,
  getNextPageParam: (last: NovaPagingResponse<unknown>) =>
    last.hasNext ? last.page + 1 : undefined,
};

export function useInquiries() {
  return useInfiniteQuery({
    ...paging,
    queryKey: [...INQUIRIES_KEY, 'list'],
    queryFn: ({ pageParam }) => supportApi.inquiries(pageParam),
  });
}

export function useInquiry(inquiryId: number) {
  return useQuery({
    queryKey: [...INQUIRIES_KEY, inquiryId],
    queryFn: () => supportApi.inquiry(inquiryId),
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useCreateInquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: supportApi.createInquiry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: INQUIRIES_KEY }),
  });
}

export function useNotices() {
  return useInfiniteQuery({
    ...paging,
    queryKey: ['notices', 'list'],
    queryFn: ({ pageParam }) => supportApi.notices(pageParam),
  });
}

export function useNotice(noticeId: number) {
  return useQuery({
    queryKey: ['notices', noticeId],
    queryFn: () => supportApi.notice(noticeId),
    meta: { skipGlobalErrorHandler: true },
  });
}
