/** 채팅 타입 (nova-api `ChatDto`) */
import type { MemberCard } from '@/features/member';
import type { MemberMode } from '@/shared/api/codes';

export interface ChatMessage {
  /** 클수록 나중 대화 */
  messageId: number;
  mine: boolean;
  /** 사진이면 null. 글자로만 보여 준다 */
  content: string | null;
  /** 글이면 null */
  imageUrl: string | null;
  sentAt: string;
}

export interface ChatRoom {
  /** 같은 회원과 모드마다 방이 따로 있어, 방은 회원이 아니라 이 번호로 구분한다 */
  roomId: number;
  mode: MemberMode;
  member: MemberCard;
  lastMessage: ChatMessage | null;
  lastActiveAt: string;
  unreadCount: number;
  /** 친구를 삭제했으면 false. 다시 친구가 되면 이 방을 이어서 쓴다 */
  sendable: boolean;
  /** 말이 없으면 대화가 끝나는 시각. 소개팅·맞선에서 친구인 동안만 있다 */
  endsAt: string | null;
  /** 내가 답할 차례인지 */
  myTurn: boolean;
}

export interface ChatMessages {
  /** 항상 오래된 것부터 */
  messages: ChatMessage[];
  /** 요청한 방향(지난 대화 또는 새 대화)으로 더 있는지 */
  hasMore: boolean;
  /** 상대가 읽은 마지막 대화 번호. 없으면 0 */
  partnerReadMessageId: number;
  sendable: boolean;
  endsAt: string | null;
  myTurn: boolean;
}
