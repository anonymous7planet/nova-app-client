import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { useIsFocused } from 'expo-router';
import { http, HttpResponse } from 'msw';
import { ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { reply, replyError } from '@/test/msw/reply';
import { chatMessage } from '@/test/msw/samples';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import type { ChatMessage } from '../model/types';
import { ChatRoomView } from './ChatRoomView';

jest.mock('expo-router', () => ({
  ...jest.requireActual<object>('expo-router'),
  useIsFocused: jest.fn(() => true),
}));

const MESSAGES = '/api/member/v1/chat-rooms/:roomId/messages';
const READ = '/api/member/v1/chat-rooms/:roomId/read';
const page = {
  messages: [] as ChatMessage[],
  hasMore: false,
  partnerReadMessageId: 0,
  sendable: true,
  endsAt: null as string | null,
  myTurn: false,
};

const onLeave = jest.fn();
const openRoom = () => renderWithProviders(<ChatRoomView roomId={7} onLeave={onLeave} />);

/** `before`·`after` 값에 따라 대화를 나눠 주고, 받은 요청을 모은다 */
function serveMessages(find: (query: URLSearchParams) => Partial<typeof page>) {
  const queries: string[] = [];
  server.use(
    http.get(API(MESSAGES), ({ request }) => {
      const query = new URL(request.url).searchParams;
      queries.push(query.toString());
      return HttpResponse.json(ok({ ...page, ...find(query) }));
    }),
  );
  return queries;
}

describe('ChatRoomView', () => {
  beforeEach(() => jest.mocked(useIsFocused).mockReturnValue(true));

  it('처음 대화를 보여 주고 마지막 대화까지 읽음 처리한다', async () => {
    const read = reply('post', READ, null);
    await openRoom();
    expect(await screen.findByText('대화 12')).toBeOnTheScreen();
    await waitFor(() => expect(read.map(({ body }) => body)).toEqual([{ messageId: 12 }]));
  });

  it('새 대화가 더 있으면 끝까지 이어 받고, 상대가 읽은 내 글에 "읽음" 을 붙인다', async () => {
    serveMessages((query) => {
      if (!query.has('after')) return { messages: [chatMessage(1, { mine: true })] };
      if (query.get('after') === '1') return { messages: [chatMessage(2)], hasMore: true };
      if (query.get('after') === '2') return { messages: [chatMessage(3)] };
      return { partnerReadMessageId: 1 };
    });
    await openRoom();
    expect(await screen.findByText('대화 2')).toBeOnTheScreen();
    expect(await screen.findByText('대화 3')).toBeOnTheScreen();
    expect(await screen.findByText('읽음', {}, { timeout: 6_000 })).toBeOnTheScreen();
  });

  it('화면이 가려져 있으면 새 대화를 묻지 않고 읽음 처리도 하지 않는다', async () => {
    jest.mocked(useIsFocused).mockReturnValue(false);
    const read = reply('post', READ, null);
    const queries = serveMessages(() => ({ messages: [chatMessage(1)] }));
    await openRoom();
    await screen.findByText('대화 1');
    expect(queries.filter((query) => query.includes('after'))).toEqual([]);
    expect(read).toEqual([]);
  });

  it('위로 올리면 지난 대화를 이어 받는다', async () => {
    serveMessages((query) =>
      query.has('before')
        ? { messages: [chatMessage(Number(query.get('before')) - 1)] }
        : { messages: query.has('after') ? [] : [chatMessage(10)], hasMore: !query.has('after') },
    );
    await openRoom();
    await fireEvent(await screen.findByText('대화 10'), 'endReached');
    expect(await screen.findByText('대화 9')).toBeOnTheScreen();
  });

  it('글을 보내면 바로 보이고 입력칸이 비워진다', async () => {
    const sent = reply('post', MESSAGES, chatMessage(13, { mine: true, content: '안녕하세요' }));
    const { user } = await openRoom();
    const input = await screen.findByLabelText('대화 입력');
    await user.type(input, '  안녕하세요 ');
    await user.press(screen.getByRole('button', { name: '보내기' }));
    expect(await screen.findByText('안녕하세요')).toBeOnTheScreen();
    expect(sent[0]?.body).toEqual({ content: '안녕하세요' });
    await waitFor(() => expect(input).toHaveProp('value', ''));
  });

  it('보내지 못하면 쓴 글을 남겨 둔다', async () => {
    server.use(http.post(API(MESSAGES), () => HttpResponse.error()));
    const { user } = await openRoom();
    const input = await screen.findByLabelText('대화 입력');
    await user.type(input, '안녕');
    await user.press(screen.getByRole('button', { name: '보내기' }));
    expect(await screen.findByText('네트워크 연결을 확인해 주세요.')).toBeOnTheScreen();
    expect(input).toHaveProp('value', '안녕');
  });

  it('친구가 끊긴 뒤 보내면 입력칸 대신 안내를 보여 준다', async () => {
    replyError('post', MESSAGES, 409, { code: 'MEMBER-409-10', message: '보낼 수 없습니다.' });
    const { user } = await openRoom();
    await user.type(await screen.findByLabelText('대화 입력'), '안녕');
    await user.press(screen.getByRole('button', { name: '보내기' }));
    expect(await screen.findByText(/친구가 아니어서/)).toBeOnTheScreen();
    expect(screen.queryByLabelText('대화 입력')).toBeNull();
  });

  it('사라진 채팅방이면 목록으로 돌아가게 한다', async () => {
    replyError('get', MESSAGES, 404, { code: 'MEMBER-404-07' });
    const { user } = await openRoom();
    await user.press(await screen.findByRole('button', { name: '채팅 목록으로' }));
    expect(onLeave).toHaveBeenCalled();
  });
});

describe('ChatRoomView 내 차례', () => {
  it('내 차례와 대화가 끝나는 시각을 보여 준다', async () => {
    serveMessages(() => ({ myTurn: true, endsAt: '2027-01-09 20:00:00' }));
    await openRoom();
    expect(await screen.findByText('내가 답할 차례예요')).toBeOnTheScreen();
    expect(screen.getByText(/2027.*까지 말이 없으면 대화가 끝나요/)).toBeOnTheScreen();
  });
});
