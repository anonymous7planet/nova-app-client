/** 화면에 보여 주는 대화 하나의 상태와, 새로 받은 대화를 합치는 규칙 */
import { formatDate } from '@/shared/utils/date';
import type { ChatMessage, ChatMessages } from './types';

export interface Conversation {
  messages: ChatMessage[];
  /** 지난 대화가 더 있는지 */
  hasOlder: boolean;
  partnerReadMessageId: number;
  sendable: boolean;
  endsAt: string | null;
  myTurn: boolean;
}

/** 번호로 중복을 없애고 순서를 맞춘다. 보내기 응답과 새 대화 확인이 같은 대화를 함께 가져올 수 있다 */
function mergeMessages(current: ChatMessage[], incoming: readonly ChatMessage[]): ChatMessage[] {
  if (incoming.length === 0) return current;
  const byId = new Map([...current, ...incoming].map((message) => [message.messageId, message]));
  return [...byId.values()].toSorted((a, b) => a.messageId - b.messageId);
}

export function addMessages(
  conversation: Conversation,
  incoming: readonly ChatMessage[],
): Conversation {
  return { ...conversation, messages: mergeMessages(conversation.messages, incoming) };
}

/** 지난 대화를 앞에 붙인다 */
export function addOlder(conversation: Conversation, page: ChatMessages): Conversation {
  return { ...addMessages(conversation, page.messages), hasOlder: page.hasMore };
}

/** 새 대화를 뒤에 붙이고 상대가 읽은 위치를 맞춘다 */
export function addNewer(conversation: Conversation, page: ChatMessages): Conversation {
  return {
    ...addMessages(conversation, page.messages),
    // 응답 순서가 바뀌어도 "읽음" 표시가 뒤로 돌아가지 않게 한다
    partnerReadMessageId: Math.max(conversation.partnerReadMessageId, page.partnerReadMessageId),
    sendable: page.sendable,
    endsAt: page.endsAt,
    myTurn: page.myTurn,
  };
}

export const lastMessageId = ({ messages }: Conversation): number =>
  messages.at(-1)?.messageId ?? 0;

export interface MessageItem {
  message: ChatMessage;
  /** 이 대화부터 날짜가 바뀌면 그 날짜 */
  dateLabel: string | null;
  isRead: boolean;
}

/** 목록에 그릴 항목. 아래에서 위로 쌓는 목록(`inverted`)이라 최근 것부터 돌려준다 */
export function toMessageItems({ messages, partnerReadMessageId }: Conversation): MessageItem[] {
  return messages
    .map((message, index) => {
      const date = formatDate(message.sentAt);
      const previous = messages[index - 1];
      return {
        message,
        dateLabel: previous && formatDate(previous.sentAt) === date ? null : date,
        isRead: message.mine && message.messageId <= partnerReadMessageId,
      };
    })
    .toReversed();
}
