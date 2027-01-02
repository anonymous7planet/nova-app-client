import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { notificationApi } from '../api/notificationApi';

const UNREAD_KEY = ['notifications', 'unread'] as const;

/** 상단 종 모양에 붙이는 안 읽은 수. 실패해도 알리지 않는다 (숫자만 안 보임) */
export function useUnreadNotifications() {
  return useQuery({
    queryKey: UNREAD_KEY,
    queryFn: async () => (await notificationApi.list()).unreadCount,
    meta: { skipGlobalErrorHandler: true },
  });
}

/**
 * 알림함 목록. 열면 가장 최근 알림까지 읽음 처리한다.
 *
 * 목록의 "새 알림" 점은 받은 그대로 둔다. 바로 지우면 무엇이 새 알림이었는지 알 수 없다.
 */
export function useNotifications() {
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ['notifications', 'list'],
    queryFn: ({ pageParam }) => notificationApi.list(pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (page) => page.nextBefore ?? undefined,
    // 열 때마다 새로 받는다
    staleTime: 0,
    gcTime: 0,
  });

  const newest = query.data?.pages[0];
  const latestId = Math.max(0, ...(newest?.notifications ?? []).map((n) => n.notificationId));
  const hasUnread = (newest?.unreadCount ?? 0) > 0;
  useEffect(() => {
    if (latestId === 0 || !hasUnread) return;
    notificationApi.read(latestId).then(
      () => queryClient.invalidateQueries({ queryKey: UNREAD_KEY }),
      () => {}, // 읽음 처리에 실패하면 숫자가 남아 있고, 다음에 열 때 다시 보낸다
    );
  }, [latestId, hasUnread, queryClient]);

  return query;
}

const SETTINGS_KEY = ['notifications', 'settings'] as const;

export function useNotificationSettings() {
  return useQuery({ queryKey: SETTINGS_KEY, queryFn: notificationApi.settings });
}

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.updateSettings,
    onSuccess: (settings) => queryClient.setQueryData(SETTINGS_KEY, settings),
  });
}
