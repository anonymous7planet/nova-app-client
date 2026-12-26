import { useQuery } from '@tanstack/react-query';
import { RELATION_KEY } from '@/shared/api/queryKeys';
import { chatApi } from '../api/chatApi';
import { CONNECTED_POLL_MS, useChatConnection } from '../model/chatConnection';

export const CHAT_ROOMS_KEY = [RELATION_KEY, 'chat-rooms'] as const;
/** 신호 연결이 끊겨 있을 때, 채팅 목록이 보이는 동안 새 대화를 확인하는 간격 */
const LIST_REFRESH_MS = 10_000;

export interface UseChatRoomsOptions {
  enabled?: boolean;
  /** 목록 화면이 보이는 동안 주기적으로 다시 받는다 */
  isWatching?: boolean;
}

export function useChatRooms({ enabled = true, isWatching = false }: UseChatRoomsOptions = {}) {
  const isConnected = useChatConnection((s) => s.isConnected);
  return useQuery({
    queryKey: CHAT_ROOMS_KEY,
    queryFn: chatApi.rooms,
    enabled,
    refetchInterval: isWatching && (isConnected ? CONNECTED_POLL_MS : LIST_REFRESH_MS),
    // 주기적으로 확인하므로 실패할 때마다 알리지 않는다. 처음부터 실패하면 화면이 안내한다
    meta: { skipGlobalErrorHandler: true },
  });
}
