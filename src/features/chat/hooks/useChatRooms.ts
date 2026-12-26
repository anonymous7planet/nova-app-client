import { useQuery } from '@tanstack/react-query';
import type { MemberMode } from '@/shared/api/codes';
import { RELATION_KEY } from '@/shared/api/queryKeys';
import { chatApi } from '../api/chatApi';
import { CONNECTED_POLL_MS, useChatConnection } from '../model/chatConnection';
import type { ChatRoom } from '../model/types';

/** 모든 모드의 채팅방 목록 */
export const CHAT_ROOMS_KEY = [RELATION_KEY, 'chat-rooms'] as const;
/** 신호 연결이 끊겨 있을 때, 채팅 목록이 보이는 동안 새 대화를 확인하는 간격 */
const LIST_REFRESH_MS = 10_000;

export interface UseChatRoomsOptions {
  enabled?: boolean;
  /** 목록 화면이 보이는 동안 주기적으로 다시 받는다 */
  isWatching?: boolean;
}

export function useChatRooms(
  mode: MemberMode,
  { enabled = true, isWatching = false }: UseChatRoomsOptions = {},
) {
  const isConnected = useChatConnection((s) => s.isConnected);
  return useQuery({
    queryKey: [...CHAT_ROOMS_KEY, mode],
    queryFn: () => chatApi.rooms(mode),
    enabled,
    refetchInterval: isWatching && (isConnected ? CONNECTED_POLL_MS : LIST_REFRESH_MS),
    // 주기적으로 확인하므로 실패할 때마다 알리지 않는다. 처음부터 실패하면 화면이 안내한다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 채팅방 하나. 주소에는 번호만 있어 어느 모드의 방인지 두 목록에서 찾는다 */
export function useChatRoom(roomId: number): ChatRoom | undefined {
  const find = (rooms: ChatRoom[] | undefined) => rooms?.find((room) => room.roomId === roomId);
  const dating = useChatRooms('DATING');
  const datingRoom = find(dating.data);
  const friend = useChatRooms('FRIEND', { enabled: !dating.isPending && !datingRoom });
  return datingRoom ?? find(friend.data);
}

export function countUnread(rooms: readonly ChatRoom[] | undefined): number {
  return rooms?.reduce((sum, room) => sum + room.unreadCount, 0) ?? 0;
}
