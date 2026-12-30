/** 채팅 API (nova-api `ChatController`) */
import type { MemberMode } from '@/shared/api/codes';
import { http } from '@/shared/api/http';
import { appendFile, type PickedFile } from '@/shared/files';
import type { ChatMessage, ChatMessages, ChatRoom } from '../model/types';

const ROOMS = '/api/member/v1/chat-rooms';
const UPLOAD_TIMEOUT_MS = 60_000;

export const CHAT_ERROR = {
  /** 차단·신고로 사라진 채팅방 */
  ROOM_NOT_FOUND: 'MEMBER-404-07',
  /** 친구를 삭제해 보낼 수 없음 */
  NOT_SENDABLE: 'MEMBER-409-10',
} as const;

export const chatApi = {
  /** 최근에 대화한 순서 */
  rooms: (mode: MemberMode) => http.get<ChatRoom[]>(ROOMS, { params: { mode } }),
  /** 둘 다 없으면 가장 최근 대화, `before` 는 지난 대화, `after` 는 새 대화 */
  messages: (roomId: number, range: { before?: number; after?: number } = {}) =>
    http.get<ChatMessages>(`${ROOMS}/${roomId}/messages`, { params: { ...range, size: 50 } }),
  send: (roomId: number, content: string) =>
    http.post<ChatMessage>(`${ROOMS}/${roomId}/messages`, { content }),
  sendImage: (roomId: number, image: PickedFile) => {
    const form = new FormData();
    appendFile(form, 'file', image);
    return http.post<ChatMessage>(`${ROOMS}/${roomId}/images`, form, {
      timeout: UPLOAD_TIMEOUT_MS,
    });
  },
  /** 이 번호까지 모두 읽음 */
  read: (roomId: number, messageId: number) => http.post(`${ROOMS}/${roomId}/read`, { messageId }),
};
