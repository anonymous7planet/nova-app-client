/** 친구·채팅·알림이 모드(친구찾기, 소개팅/맞선)별로 나뉘는지 검사한다 */
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { http, HttpResponse } from 'msw';
import { useAuthStore } from '@/features/auth';
import { selectMode } from '@/features/mode';
import type { MemberMode } from '@/shared/api/codes';
import { tokenStore } from '@/shared/auth/tokenStore';
import { pickImages } from '@/shared/files';
import { ok, tokenInfo } from './msw/fixtures';
import { API } from './msw/handlers';
import { reply, replyError } from './msw/reply';
import {
  chatMessage,
  DATE_MODES,
  HARIN,
  JIWOO,
  JIWOO_ROOM,
  NEW_MEMBER_MODES,
  notification,
} from './msw/samples';
import { server } from './msw/server';
import { renderApp } from './renderApp';

jest.mock('@/shared/files', () => ({
  ...jest.requireActual<object>('@/shared/files'),
  pickImages: jest.fn(),
}));

const MODES = '/api/auth/v1/members/me/modes';
const FRIENDS = '/api/auth/v1/friends';
const ROOMS = '/api/auth/v1/chat-rooms';

const friendOf = (mode: MemberMode, member = JIWOO) => ({
  mode,
  member,
  friendsSince: '2026-12-20 10:00:00',
});
const HARIN_ROOM = {
  ...JIWOO_ROOM,
  roomId: 20,
  mode: 'FRIEND',
  member: HARIN,
  lastMessage: chatMessage(30, { content: '토요일 등산 어때요?' }),
};

/** 모드마다 다른 목록을 돌려주고, 요청한 모드를 차례로 모은다 */
function replyByMode(path: string, lists: Partial<Record<MemberMode, unknown[]>>) {
  const requested: (string | null)[] = [];
  server.use(
    http.get(API(path), ({ request }) => {
      const mode = new URL(request.url).searchParams.get('mode');
      requested.push(mode);
      return HttpResponse.json(ok(lists[mode as MemberMode] ?? []));
    }),
  );
  return requested;
}

async function openApp(url: string) {
  useAuthStore.setState({
    user: { email: 'user@nova.com', name: '홍길동', gender: 'M' },
    status: 'checking',
    isNewMember: false,
  });
  tokenStore.setTokens(tokenInfo('saved'));
  await renderApp(url);
  return userEvent.setup();
}
const modeTab = (name: RegExp) => screen.findByRole('tab', { name });

describe('모드별 친구·채팅', () => {
  beforeEach(() => act(() => useAuthStore.getState().signOut()));

  it('두 모드를 켰으면 전환하고, 고른 모드를 친구와 채팅이 함께 쓴다', async () => {
    replyByMode(FRIENDS, { DATING: [friendOf('DATING')], FRIEND: [friendOf('FRIEND', HARIN)] });
    replyByMode(ROOMS, { DATING: [JIWOO_ROOM], FRIEND: [HARIN_ROOM] });
    const user = await openApp('/friends');
    expect(await screen.findByText(/^지우/)).toBeOnTheScreen();
    await user.press(await modeTab(/^친구찾기/));
    expect(await screen.findByText('하린')).toBeOnTheScreen(); // 친구찾기에서는 나이가 없다
    expect(screen.queryByText(/^지우/)).toBeNull();

    await act(() => router.navigate('/chats'));
    expect(await screen.findByText('토요일 등산 어때요?')).toBeOnTheScreen();
    expect(screen.queryByText('내일 카페 어때요?')).toBeNull();
  });

  it('다른 모드에 안 읽은 대화가 있으면 알려 준다', async () => {
    replyByMode(ROOMS, { FRIEND: [HARIN_ROOM] });
    await openApp('/chats');
    expect(await modeTab(/친구찾기 새 소식 있음/)).toBeOnTheScreen();
  });

  it('하나만 켰으면 전환 없이 그 모드의 목록을 받는다', async () => {
    reply('get', MODES, NEW_MEMBER_MODES);
    replyByMode(ROOMS, {});
    await openApp('/friends');
    expect(await screen.findByText('모임에서 만난 친구가 여기에 보여요.')).toBeOnTheScreen();
    expect(screen.queryByRole('tab', { name: /소개팅/ })).toBeNull();
  });

  it('끈 모드에 대화가 남아 있으면 전환을 보여 준다', async () => {
    reply('get', MODES, NEW_MEMBER_MODES);
    const user = await openApp('/chats'); // 기본 응답: 소개팅/맞선에 대화가 하나 있다
    await user.press(await modeTab(/^소개팅/));
    expect(await screen.findByText('내일 카페 어때요?')).toBeOnTheScreen();
  });

  it('끈 모드에 남은 것이 없으면 고른 적이 있어도 켜 둔 모드를 보여 준다', async () => {
    reply('get', MODES, { ...DATE_MODES, friendEnabled: false });
    replyByMode(FRIENDS, { DATING: [friendOf('DATING')] });
    selectMode('FRIEND');
    await openApp('/friends');
    expect(await screen.findByText(/^지우/)).toBeOnTheScreen();
    expect(screen.queryByRole('tab', { name: /^친구찾기/ })).toBeNull();
  });

  it('모드 조회에 실패해도 소개팅/맞선 목록과 전환을 보여 준다', async () => {
    replyError('get', MODES, 500, { code: 'COMMON-500-01' });
    await openApp('/chats');
    expect(await screen.findByText('내일 카페 어때요?', {}, { timeout: 5_000 })).toBeOnTheScreen();
    expect(await modeTab(/^친구찾기/)).toBeOnTheScreen();
  });

  it('친구를 길게 누르면 보고 있는 모드의 친구만 삭제한다', async () => {
    replyByMode(FRIENDS, { FRIEND: [friendOf('FRIEND', HARIN)] });
    const removed = reply('delete', `${FRIENDS}/${HARIN.userUuid}`, null);
    selectMode('FRIEND');
    const user = await openApp('/friends');
    await user.longPress(await screen.findByRole('button', { name: /^하린, / }));
    await user.press(await screen.findByRole('button', { name: '친구 삭제' }));
    expect(await screen.findByText(/나중에 다시 친구 요청을 할 수 있어요/)).toBeOnTheScreen();
    expect(removed).toHaveLength(0);
    await user.press(screen.getByRole('button', { name: '친구 삭제' }));
    await waitFor(() => expect(removed[0]?.url.searchParams.get('mode')).toBe('FRIEND'));
  });

  it('탭의 숫자는 켜 둔 모드의 안 읽은 대화를 합친다', async () => {
    replyByMode(ROOMS, { DATING: [JIWOO_ROOM], FRIEND: [HARIN_ROOM] });
    await openApp('/me');
    expect(await screen.findByText('4')).toBeOnTheScreen();
  });

  it.each([
    ['친구찾기', 20, '하린', 0],
    ['소개팅/맞선', 7, '지우', 1],
  ])(
    '%s 채팅방의 이름을 찾고, 프로필 보기는 소개팅/맞선 메뉴에만 있다',
    async (_, id, name, count) => {
      replyByMode(ROOMS, { DATING: [JIWOO_ROOM], FRIEND: [HARIN_ROOM] });
      const user = await openApp(`/chats/${id}`);
      // 상단 제목은 글자가 아니라 네이티브 헤더의 속성으로 들어간다
      await waitFor(() => expect(JSON.stringify(screen.toJSON())).toContain(`"title":"${name}"`));
      await user.press(await screen.findByRole('button', { name: '더보기' }));
      expect(await screen.findByRole('button', { name: '신고하기' })).toBeOnTheScreen();
      expect(screen.queryAllByRole('button', { name: '프로필 보기' })).toHaveLength(count);
    },
  );
});

describe('채팅방 메뉴', () => {
  const openMenu = async (roomId: number) => {
    replyByMode(ROOMS, { DATING: [JIWOO_ROOM], FRIEND: [HARIN_ROOM] });
    const user = await openApp(`/chats/${roomId}`);
    await user.press(await screen.findByRole('button', { name: '더보기' }));
    return user;
  };

  it('친구찾기 친구를 확인한 뒤 차단하고 채팅 목록으로 간다', async () => {
    const sent = reply('post', '/api/auth/v1/blocks', null);
    const user = await openMenu(20);
    await user.press(await screen.findByRole('button', { name: '차단하기' }));
    expect(await screen.findByText(/두 모드의 친구와 대화가 모두 끝나요/)).toBeOnTheScreen();
    expect(sent).toHaveLength(0);
    await user.press(screen.getByRole('button', { name: '차단하기' }));
    await waitFor(() => expect(sent[0]?.body).toEqual({ userUuid: HARIN.userUuid }));
    await waitFor(() => expect(screen).toHavePathname('/chats'));
  });

  it('신고를 마치면 채팅 목록으로 간다', async () => {
    const sent = reply('post', '/api/auth/v1/reports', null);
    jest.mocked(pickImages).mockResolvedValue([
      {
        uri: 'file:///a.jpg',
        name: 'a.jpg',
        type: 'image/jpeg',
        size: 3,
        file: new File(['abc'], 'a.jpg', { type: 'image/jpeg' }),
      },
    ]);
    const user = await openMenu(20);
    await user.press(await screen.findByRole('button', { name: '신고하기' }));
    await user.press(await screen.findByRole('button', { name: '신고 사유' }));
    await user.press(await screen.findByRole('radio', { name: '협박' }));
    await user.press(screen.getByRole('button', { name: '사진 추가' }));
    await user.press(screen.getAllByRole('button', { name: '신고하기' }).at(-1)!);
    expect(await screen.findByText(/두 모드의 친구와 대화가 모두 끝나요/)).toBeOnTheScreen();
    await user.press(screen.getAllByRole('button', { name: '신고하기' }).at(-1)!);
    await waitFor(() => expect(screen).toHavePathname('/chats'));
    expect(screen.getByText(/처리 결과는 따로 알려 드리지 않아요/)).toBeOnTheScreen();
    const form = sent[0]?.body as FormData;
    expect(form.get('reportedUserUuid')).toBe(HARIN.userUuid);
  });
});

describe('친구를 삭제한 뒤', () => {
  const REQUESTS = '/api/auth/v1/friend-requests';
  const MESSAGES = `${ROOMS}/:roomId/messages`;
  const page = (sendable: boolean) => ({
    messages: [chatMessage(30, { content: '토요일 등산 어때요?' })],
    hasMore: false,
    partnerReadMessageId: 0,
    sendable,
  });
  const requestOf = (status: string) => ({
    requestId: 5,
    mode: 'FRIEND',
    member: HARIN,
    status,
    requestedAt: '2026-12-24 10:00:00',
    expiresAt: '2026-12-31 10:00:00',
  });
  /** 받은 요청과 보낸 요청에 다른 목록을 돌려준다 */
  const replyRequests = (lists: { RECEIVED?: unknown[]; SENT?: unknown[] }) =>
    server.use(
      http.get(API(REQUESTS), ({ request }) => {
        const direction = new URL(request.url).searchParams.get('direction');
        return HttpResponse.json(ok(lists[direction as 'SENT'] ?? []));
      }),
    );
  const closedRoom = { ...HARIN_ROOM, sendable: false };

  it('말풍선을 누르면 그 친구의 채팅방이 열린다', async () => {
    replyByMode(FRIENDS, { FRIEND: [friendOf('FRIEND', HARIN)] });
    replyByMode(ROOMS, { FRIEND: [HARIN_ROOM] });
    selectMode('FRIEND');
    const user = await openApp('/friends');
    await user.press(await screen.findByRole('button', { name: '하린님과 대화하기' }));
    await waitFor(() => expect(screen).toHavePathname('/chats/20'));
  });

  it('채팅방 메뉴에서 삭제하면 방에 남아 입력칸 대신 친구 요청을 보여 준다', async () => {
    replyByMode(ROOMS, { FRIEND: [HARIN_ROOM] });
    reply('get', MESSAGES, page(true));
    const removed = reply('delete', `${FRIENDS}/${HARIN.userUuid}`, null);
    const user = await openApp('/chats/20');
    await screen.findByLabelText('대화 입력');
    await user.press(await screen.findByRole('button', { name: '더보기' }));
    await user.press(await screen.findByRole('button', { name: '친구 삭제' }));
    expect(await screen.findByText(/나중에 다시 친구 요청을 할 수 있어요/)).toBeOnTheScreen();
    replyByMode(ROOMS, { FRIEND: [closedRoom] });
    reply('get', MESSAGES, page(false));
    await user.press(screen.getByRole('button', { name: '친구 삭제' }));
    expect(await screen.findByRole('button', { name: '친구 요청' })).toBeOnTheScreen();
    expect(removed[0]?.url.searchParams.get('mode')).toBe('FRIEND');
    expect(screen).toHavePathname('/chats/20');
    // 이미 삭제한 친구의 메뉴에는 나오지 않는다
    await user.press(screen.getByRole('button', { name: '더보기' }));
    await screen.findByRole('button', { name: '신고하기' });
    expect(screen.queryByRole('button', { name: '친구 삭제' })).toBeNull();
  });

  it('채팅방에서 그 모드로 다시 요청하고, 답을 기다리는 상태로 바뀐다', async () => {
    replyByMode(ROOMS, { FRIEND: [closedRoom] });
    reply('get', MESSAGES, page(false));
    replyRequests({ SENT: [requestOf('ENDED')] });
    const sent = reply('post', REQUESTS, { requestId: 5, status: 'PENDING' });
    const user = await openApp('/chats/20');
    const button = await screen.findByRole('button', { name: '친구 요청' });
    replyRequests({ SENT: [requestOf('PENDING')] });
    await user.press(button);
    expect(await screen.findByRole('button', { name: /답을 기다리는 중/ })).toBeOnTheScreen();
    expect(sent[0]?.body).toEqual({ userUuid: HARIN.userUuid, mode: 'FRIEND' });
  });

  it('상대의 요청을 수락하면 같은 방의 입력칸이 바로 열린다', async () => {
    replyByMode(ROOMS, { FRIEND: [closedRoom] });
    reply('get', MESSAGES, page(false));
    replyRequests({ RECEIVED: [requestOf('PENDING')] });
    reply('post', `${REQUESTS}/5/accept`, null);
    const user = await openApp('/chats/20');
    const accept = await screen.findByRole('button', { name: '수락' });
    reply('get', MESSAGES, page(true));
    await user.press(accept);
    // 연결이 끊겼을 때의 확인 간격(3초)보다 먼저 열려야 한다
    expect(await screen.findByLabelText('대화 입력', {}, { timeout: 2_000 })).toBeOnTheScreen();
    expect(screen.getByText('토요일 등산 어때요?')).toBeOnTheScreen();
  });

  it('다시 보낸 요청도 끝났으면 서버의 이유를 보여 주고 버튼을 막는다', async () => {
    replyByMode(ROOMS, { DATING: [{ ...JIWOO_ROOM, sendable: false }] });
    replyRequests({ SENT: [{ ...requestOf('ENDED'), mode: 'DATING', member: JIWOO }] });
    replyError('post', REQUESTS, 409, { code: 'AUTH-409-13', message: '이미 요청했습니다.' });
    const user = await openApp(`/members/${JIWOO.userUuid}`);
    await user.press(await screen.findByRole('button', { name: '친구 요청' }));
    expect(await screen.findByText('이미 요청했습니다.')).toBeOnTheScreen();
    expect(await screen.findByRole('button', { name: '이미 요청한 회원입니다' })).toBeDisabled();
  });
});

describe('알림의 모드', () => {
  beforeEach(() => act(() => useAuthStore.getState().signOut()));

  const openNotification = async (mode: MemberMode | null, type: string, text: RegExp) => {
    reply('get', '/api/auth/v1/notifications', {
      notifications: [notification(9, type, { mode, member: HARIN })],
      unreadCount: 1,
      nextBefore: null,
    });
    const user = await openApp('/notifications');
    await user.press(await screen.findByText(text));
  };

  it('친구 요청 알림을 누르면 그 모드의 받은 요청이 열린다', async () => {
    const requested = replyByMode('/api/auth/v1/friend-requests', {});
    await openNotification('FRIEND', 'FRIEND_REQUEST_RECEIVED', /하린님/);
    await waitFor(() => expect(screen).toHavePathname('/friends'));
    expect(await modeTab(/^친구찾기/)).toBeSelected();
    expect(requested).toContain('FRIEND');
  });

  it('계정 알림은 보고 있던 모드를 바꾸지 않는다', async () => {
    await act(() => selectMode('FRIEND'));
    await openNotification(null, 'SANCTIONED', /이용 제재/);
    await waitFor(() => expect(screen).toHavePathname('/sanctions'));
    await act(() => router.navigate('/friends'));
    expect(await modeTab(/^친구찾기/)).toBeSelected();
  });
});
