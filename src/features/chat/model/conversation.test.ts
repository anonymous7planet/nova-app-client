import { chatMessage } from '@/test/msw/samples';
import { addMessages, addNewer, addOlder, toMessageItems, type Conversation } from './conversation';

const base: Conversation = {
  messages: [chatMessage(5), chatMessage(6)],
  hasOlder: true,
  partnerReadMessageId: 5,
  sendable: true,
  endsAt: null,
  myTurn: false,
};
const page = {
  messages: [],
  hasMore: false,
  partnerReadMessageId: 0,
  sendable: true,
  endsAt: null,
  myTurn: false,
};
const ids = ({ messages }: Conversation) => messages.map((message) => message.messageId);

describe('대화 합치기', () => {
  it('같은 대화가 두 번 와도 하나만 남기고 번호 순서로 둔다', () => {
    const sent = addMessages(base, [chatMessage(8)]);
    expect(ids(addNewer(sent, { ...page, messages: [chatMessage(7), chatMessage(8)] }))).toEqual([
      5, 6, 7, 8,
    ]);
  });

  it('지난 대화는 앞에 붙고, 읽은 위치는 바뀌지 않는다', () => {
    const result = addOlder(base, { ...page, messages: [chatMessage(3), chatMessage(4)] });
    expect(ids(result)).toEqual([3, 4, 5, 6]);
    expect(result).toMatchObject({ hasOlder: false, partnerReadMessageId: 5 });
  });

  it('늦게 온 옛 응답이 읽음 표시를 되돌리지 않는다', () => {
    expect(addNewer(base, { ...page, partnerReadMessageId: 3 }).partnerReadMessageId).toBe(5);
  });

  it('친구를 끊으면 보낼 수 없는 상태가 된다', () => {
    expect(addNewer(base, { ...page, sendable: false }).sendable).toBe(false);
  });
});

describe('toMessageItems', () => {
  it('최근 것부터 돌려주고, 날짜가 바뀌는 첫 대화에만 날짜를 붙인다', () => {
    const items = toMessageItems({
      ...base,
      messages: [
        chatMessage(1, { sentAt: '2026-12-23 23:50:00' }),
        chatMessage(2, { sentAt: '2026-12-23 23:59:00' }),
        chatMessage(3, { sentAt: '2026-12-24 00:01:00' }),
      ],
    });
    expect(items.map(({ message, dateLabel }) => [message.messageId, dateLabel !== null])).toEqual([
      [3, true],
      [2, false],
      [1, true],
    ]);
  });

  it('상대가 읽은 번호까지의 내 글만 읽음이다', () => {
    const items = toMessageItems({
      ...base,
      messages: [chatMessage(4), chatMessage(5, { mine: true }), chatMessage(6, { mine: true })],
    });
    expect(items.map(({ isRead }) => isRead)).toEqual([false, true, false]);
  });
});
