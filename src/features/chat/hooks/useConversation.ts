/**
 * 채팅방 하나의 대화: 처음 받기, 지난 대화 더 받기, 새 대화 확인, 보내기, 읽음 처리
 *
 * - 새 대화는 채팅 신호가 오면 확인한다(`useChatSignals`). 연결이 끊겨 있으면 화면이 보이는 동안 3초마다 물어본다.
 * - 대화는 조회 캐시 한 곳에 모으고, 새로 받은 것만 합친다.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { RELATION_KEY } from '@/shared/api/queryKeys';
import type { PickedFile } from '@/shared/files';
import { CHAT_ERROR, chatApi } from '../api/chatApi';
import {
  addMessages,
  addNewer,
  addOlder,
  lastMessageId,
  type Conversation,
} from '../model/conversation';
import { CONNECTED_POLL_MS, useChatConnection } from '../model/chatConnection';
import type { ChatMessage } from '../model/types';
import { CHAT_ROOMS_KEY } from './useChatRooms';

/** 다시 친구가 되거나 삭제하면 보낼 수 있는지가 바뀌므로, 관계가 바뀔 때 함께 확인한다 */
export const CHAT_POLL_KEY = [RELATION_KEY, 'chat-poll'] as const;
/** 신호 연결이 끊겨 있을 때 새 대화를 확인하는 간격 (nova-api 안내 값) */
const POLL_INTERVAL_MS = 3000;

export function useConversation(roomId: number, isActive: boolean) {
  const queryClient = useQueryClient();
  const isConnected = useChatConnection((s) => s.isConnected);
  const key = ['chat-messages', roomId] as const;
  const update = (change: (conversation: Conversation) => Conversation) =>
    queryClient.setQueryData<Conversation>(key, (current) => current && change(current));

  const conversation = useQuery({
    queryKey: key,
    queryFn: async (): Promise<Conversation> => {
      const { hasMore, ...rest } = await chatApi.messages(roomId);
      return { ...rest, hasOlder: hasMore };
    },
    // 이후 대화는 아래 확인이 이어 붙인다. 화면을 닫으면 지워 다음에 새로 받는다
    staleTime: Infinity,
    gcTime: 0,
    meta: { skipGlobalErrorHandler: true },
  });

  const poll = useQuery({
    queryKey: [...CHAT_POLL_KEY, roomId],
    queryFn: async () => {
      let hasMore = true;
      while (hasMore) {
        const current = queryClient.getQueryData<Conversation>(key);
        if (!current) break;
        const page = await chatApi.messages(roomId, { after: lastMessageId(current) });
        update((latest) => addNewer(latest, page));
        // 빈 응답인데 더 있다고 하면 같은 요청을 끝없이 반복하게 되므로 멈춘다
        hasMore = page.hasMore && page.messages.length > 0;
      }
      return Date.now();
    },
    enabled: isActive && conversation.isSuccess,
    refetchInterval: isConnected ? CONNECTED_POLL_MS : POLL_INTERVAL_MS,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    // 3초마다 같은 오류가 뜨지 않게 한다. 잠깐 끊긴 것이면 다음 확인에서 이어진다
    meta: { skipGlobalErrorHandler: true },
  });

  const older = useMutation({
    mutationFn: (before: number) => chatApi.messages(roomId, { before }),
    onSuccess: (page) => update((latest) => addOlder(latest, page)),
  });

  const onSent = (message: ChatMessage) => {
    // 방금 내가 보냈으니 내 차례가 아니다. 끝나는 시각은 다음 확인에서 받는다
    update((latest) => ({ ...addMessages(latest, [message]), myTurn: false }));
    void queryClient.invalidateQueries({ queryKey: CHAT_ROOMS_KEY });
  };
  const onSendError = (error: unknown) => {
    if (isNovaApiError(error) && error.code === CHAT_ERROR.NOT_SENDABLE) {
      update((latest) => ({ ...latest, sendable: false }));
    }
  };
  const send = useMutation({
    mutationFn: (content: string) => chatApi.send(roomId, content),
    onSuccess: onSent,
    onError: onSendError,
  });
  const sendImage = useMutation({
    mutationFn: (image: PickedFile) => chatApi.sendImage(roomId, image),
    onSuccess: onSent,
    onError: onSendError,
  });

  // 화면에 보인 마지막 대화까지 읽음 처리한다. 같은 번호는 한 번만 보낸다
  const lastId = conversation.data ? lastMessageId(conversation.data) : 0;
  const readId = useRef(0);
  useEffect(() => {
    if (!isActive || lastId <= readId.current) return;
    const previous = readId.current;
    readId.current = lastId;
    chatApi.read(roomId, lastId).then(
      () => queryClient.invalidateQueries({ queryKey: CHAT_ROOMS_KEY }),
      () => {
        // 실패하면 다음 대화가 올 때 다시 보낸다. 사용자가 할 일은 없어 알리지 않는다
        readId.current = previous;
      },
    );
  }, [isActive, lastId, queryClient, roomId]);

  const loadOlder = () => {
    const firstId = conversation.data?.messages[0]?.messageId;
    if (conversation.data?.hasOlder && firstId !== undefined && !older.isPending) {
      older.mutate(firstId);
    }
  };

  const error = conversation.error ?? poll.error;
  return {
    conversation,
    loadOlder,
    isLoadingOlder: older.isPending,
    send,
    sendImage,
    isRoomGone: isNovaApiError(error) && error.code === CHAT_ERROR.ROOM_NOT_FOUND,
  };
}
