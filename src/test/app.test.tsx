/** 앱 전체 흐름: 로그인 상태에 따라 열리는 화면이 바뀌는지, 화면끼리 이어지는지 검사한다 */
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { http, HttpResponse } from 'msw';
import { AppState } from 'react-native';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { eventBus } from '@/shared/lib/eventBus';
import { FakeWebSocket } from './fakeWebSocket';
import { ok, tokenInfo } from './msw/fixtures';
import { API } from './msw/handlers';
import { reply, replyError } from './msw/reply';
import {
  chatMessage,
  DATE_MODES,
  EMPTY_PREFERENCE,
  HARIN,
  JIWOO,
  MATCH_MODES,
  NEW_MEMBER_MODES,
  onePage,
  TODAY_SURVEY,
} from './msw/samples';
import { server } from './msw/server';
import { renderApp } from './renderApp';

const user = { email: 'user@nova.com', name: '홍길동', gender: 'M' } as const;

async function openApp(isLoggedIn: boolean, initialUrl = '/') {
  useAuthStore.setState({ user: isLoggedIn ? user : null, status: 'checking', isNewMember: false });
  if (isLoggedIn) tokenStore.setTokens(tokenInfo('saved'));
  await renderApp(initialUrl);
  return userEvent.setup();
}

const receivedRequest = {
  requestId: 31,
  mode: 'DATING',
  member: HARIN,
  status: 'PENDING',
  requestedAt: '2026-12-24 10:00:00',
  expiresAt: '2026-12-31 10:00:00',
};

describe('로그인 상태와 화면', () => {
  it('로그인하지 않았으면 로그인 화면이 열린다', async () => {
    await openApp(false);
    expect(await screen.findByLabelText('이메일')).toBeOnTheScreen();
    expect(screen.getByText('NOVA')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
  });

  it('저장된 토큰이 있으면 홈이 열리고, 세션이 끝나면 로그인 화면으로 간다', async () => {
    await openApp(true);
    expect(await screen.findByText('오늘의 소개')).toBeOnTheScreen();

    await act(() => eventBus.emit('auth:sessionExpired', {}));
    await waitFor(() => expect(screen).toHavePathname('/login'));
  });

  it('PAGE 오류면 오류 화면에 문구와 문의 번호를 보여 준다', async () => {
    await openApp(true);
    await screen.findByText('오늘의 소개');
    await act(() => eventBus.emit('error:page', { message: '점검 중입니다', traceId: 'abc' }));
    expect(await screen.findByText('점검 중입니다')).toBeOnTheScreen();
    expect(screen.getByText('문의 번호: abc')).toBeOnTheScreen();
  });

  it('로그인하지 않아도 공지를 볼 수 있다', async () => {
    const press = await openApp(false);
    await press.press(await screen.findByRole('button', { name: '공지사항' }));
    await press.press(await screen.findByText('연말 고객센터 운영 안내'));
    expect(await screen.findByText('12월 31일은 오후 3시까지 운영합니다.')).toBeOnTheScreen();
  });

  it('가입하면 홈을 거쳐 사진 등록 화면이 열린다', async () => {
    await openApp(false);
    await screen.findByLabelText('이메일');
    await act(() => {
      tokenStore.setTokens(tokenInfo());
      useAuthStore.setState({ isNewMember: true });
      useAuthStore.getState().signIn(user);
    });
    await waitFor(() => expect(screen).toHavePathname('/photos'));
    expect(useAuthStore.getState().isNewMember).toBe(false);
  });
});

describe('가입 승인', () => {
  it('승인 전이면 소개 대신 승인 상태를 보여 주고, 친구·채팅 API 를 부르지 않는다', async () => {
    reply('get', '/api/auth/v1/members/me/approval', {
      approval: 'REJECTED',
      rejectedReason: '사진이 흐립니다.',
      rejectedAt: '2026-12-24 10:00:00',
    });
    const calls = [
      reply('get', '/api/auth/v1/recommendations', []),
      reply('get', '/api/auth/v1/friend-requests', []),
      reply('get', '/api/auth/v1/chat-rooms', []),
    ];
    await openApp(true);
    expect(await screen.findByText('사진이 흐립니다.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '다시 신청하기' })).toBeOnTheScreen();
    expect(calls.flat()).toHaveLength(0);
  });
});

describe('새 제재 안내', () => {
  it('처음 본 제재만 한 번 알려 준다', async () => {
    reply('get', '/api/auth/v1/members/me/sanctions', {
      currentPoints: 1,
      sanctions: [
        {
          sanctionId: 4,
          type: 'WARNING',
          violationCode: 'SPAM',
          points: 1,
          startedAt: '2026-12-24 10:00:00',
          endsAt: null,
        },
      ],
    });
    const press = await openApp(true);
    await press.press(await screen.findByRole('button', { name: '확인하기' }));
    expect(await screen.findByText('광고·스팸')).toBeOnTheScreen();
    expect(screen).toHavePathname('/sanctions');
  });
});

describe('소개와 친구', () => {
  it('소개 카드에서 프로필을 열고 친구를 요청한다', async () => {
    const sent = reply('post', '/api/auth/v1/friend-requests', { requestId: 1, status: 'PENDING' });
    const press = await openApp(true);
    await press.press(await screen.findByRole('button', { name: '지우, 29세 프로필 보기' }));
    expect(await screen.findByText('주말이면 새로운 카페를 찾아다녀요.')).toBeOnTheScreen();
    await press.press(await screen.findByRole('button', { name: '친구 요청' }));
    expect(await screen.findByText('친구 요청을 보냈습니다.')).toBeOnTheScreen();
    expect(sent[0]?.body).toEqual({ userUuid: JIWOO.userUuid, mode: 'DATING' });
  });

  it('차단은 확인한 뒤 보내고 홈으로 돌아간다', async () => {
    const sent = reply('post', '/api/auth/v1/blocks', null);
    const press = await openApp(true, `/members/${JIWOO.userUuid}`);
    await press.press(await screen.findByRole('button', { name: '차단하기' }));
    await screen.findByText('지우님을 차단할까요?');
    await press.press(screen.getAllByRole('button', { name: '차단하기' }).at(-1)!);
    await waitFor(() => expect(sent[0]?.body).toEqual({ userUuid: JIWOO.userUuid }));
    await waitFor(() => expect(screen).toHavePathname('/'));
  });

  it('받은 요청 탭에서 수락한다', async () => {
    reply('get', '/api/auth/v1/friend-requests', [receivedRequest]);
    const accepted = reply('post', '/api/auth/v1/friend-requests/31/accept', null);
    const press = await openApp(true, '/friends?tab=received');
    await press.press(await screen.findByRole('button', { name: '수락' }));
    expect(await screen.findByText(/친구가 되었습니다/)).toBeOnTheScreen();
    expect(accepted).toHaveLength(1);
  });
});

describe('맞선 설문', () => {
  const TODAY = '/api/auth/v1/surveys/today';

  it('맞선 회원에게 한 번 열어 주고, 닫으면 홈 카드로 다시 연다', async () => {
    reply('get', '/api/auth/v1/members/me/modes', MATCH_MODES);
    reply('get', TODAY, TODAY_SURVEY);
    const press = await openApp(true);
    await press.press(await screen.findByRole('button', { name: '나중에 하기' }));
    await waitFor(() => expect(screen).toHavePathname('/'));
    await press.press(await screen.findByRole('button', { name: /오늘의 맞선 질문/ }));
    await waitFor(() => expect(screen).toHavePathname('/survey'));
  });

  it('소개팅 회원이면 설문을 부르지 않는다', async () => {
    const calls = reply('get', TODAY, TODAY_SURVEY);
    await openApp(true, '/survey');
    expect(await screen.findByText(/지금은 답할 질문이 없습니다/)).toBeOnTheScreen();
    expect(calls).toHaveLength(0);
  });

  it('맞선을 꺼 두었으면 설문을 부르지 않는다', async () => {
    reply('get', '/api/auth/v1/members/me/modes', { ...MATCH_MODES, datingEnabled: false });
    const calls = reply('get', TODAY, TODAY_SURVEY);
    await openApp(true);
    await screen.findByRole('button', { name: '소개팅/맞선 켜기' });
    expect(calls).toHaveLength(0);
  });

  it('내 답변 화면을 연다', async () => {
    reply('get', '/api/auth/v1/surveys/answers', onePage([]));
    await openApp(true, '/survey-answers');
    expect(await screen.findByText('아직 답한 질문이 없습니다.')).toBeOnTheScreen();
  });
});

describe('내 모드', () => {
  const MODES = '/api/auth/v1/members/me/modes';

  it('새 회원은 홈의 안내로 소개팅을 켜면 바로 소개를 받는다', async () => {
    let modes = NEW_MEMBER_MODES;
    server.use(
      http.get(API(MODES), () => HttpResponse.json(ok(modes))),
      http.get(API('/api/auth/v1/recommendations'), () =>
        HttpResponse.json(ok(modes.datingEnabled ? [JIWOO] : [])),
      ),
      http.put(API(`${MODES}/DATING`), () => {
        modes = DATE_MODES;
        return HttpResponse.json(ok(modes));
      }),
    );
    const press = await openApp(true);
    await press.press(await screen.findByRole('button', { name: '소개팅/맞선 켜기' }));
    await fireEvent(await screen.findByLabelText('소개팅/맞선'), 'valueChange', true);
    await press.press(await screen.findByRole('radio', { name: '소개팅' }));
    await screen.findByText('내 모드를 바꿨습니다.');
    await act(() => router.dismissTo('/'));
    expect(await screen.findByRole('button', { name: '지우, 29세 프로필 보기' })).toBeOnTheScreen();
  });

  it('성별 때문에 켤 수 없으면 홈에 이유를 보여 주고 버튼을 막는다', async () => {
    reply('get', MODES, { ...NEW_MEMBER_MODES, datingAvailable: false });
    await openApp(true);
    expect(await screen.findByText(/성별이 남성 또는 여성인 회원만/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '소개팅/맞선 켜기' })).toBeDisabled();
  });

  it('항목이 모자라 소개가 멈췄으면 채우러 가고, 채우고 돌아오면 안내가 사라진다', async () => {
    let missingItems = ['PREFERENCE'];
    server.use(
      http.get(API(MODES), () =>
        HttpResponse.json(
          ok({ ...DATE_MODES, requirements: [{ serviceMode: 'DATE', missingItems }] }),
        ),
      ),
    );
    reply('get', '/api/auth/v1/recommendations', []);
    const press = await openApp(true);
    await press.press(await screen.findByRole('button', { name: '모자란 항목 채우기' }));
    await press.press(await screen.findByRole('button', { name: /^내 이상형, 한 번 저장/ }));
    await waitFor(() => expect(screen).toHavePathname('/preference'));
    missingItems = [];
    await act(() => router.dismissTo('/modes'));
    await waitFor(() => expect(screen.queryByText(/소개가 멈췄어요/)).toBeNull());
  });

  it('소개팅/맞선을 켠 회원에게는 사진을 3장부터라고 안내한다', async () => {
    await openApp(true, '/photos');
    expect(await screen.findByText(/사진을 3~5장/)).toBeOnTheScreen();
  });

  it('친구찾기만 쓰는 회원에게는 1장부터라고 안내한다', async () => {
    reply('get', MODES, NEW_MEMBER_MODES);
    await openApp(true, '/photos');
    expect(await screen.findByText(/사진을 1~5장.*켜려면 3장이 필요/)).toBeOnTheScreen();
  });

  it('모드 조회에 실패해도 소개는 보여 준다', async () => {
    replyError('get', MODES, 500, { code: 'COMMON-500-01' });
    await openApp(true);
    expect(
      await screen.findByRole('button', { name: '지우, 29세 프로필 보기' }, { timeout: 5_000 }),
    ).toBeOnTheScreen();
  });

  it('내 정보에 켜 둔 모드만 이름으로 보여 준다', async () => {
    await openApp(true, '/me');
    expect(await screen.findByText('친구찾기 · 소개팅')).toBeOnTheScreen();
  });
});

describe('내 정보', () => {
  const PREFERENCE = '/api/auth/v1/members/me/preference';

  it('정한 조건 수를 보여 주고, 내 프로필·이상형·사진 관리로 간다', async () => {
    reply('get', PREFERENCE, { ...EMPTY_PREFERENCE, minAge: 26, maxAge: 34, smoker: 'N' });
    const press = await openApp(true, '/me');
    await press.press(await screen.findByRole('button', { name: '내 이상형, 조건 2개' }));
    await waitFor(() => expect(screen).toHavePathname('/preference'));
    await act(() => router.dismissTo('/me'));
    await press.press(await screen.findByRole('button', { name: '내 프로필' }));
    await waitFor(() => expect(screen).toHavePathname('/profile-edit'));
    await act(() => router.dismissTo('/me'));
    await press.press(await screen.findByRole('button', { name: '사진 관리' }));
    await waitFor(() => expect(screen).toHavePathname('/photos'));
  });

  it('이상형을 정하지 않았으면 정해 달라고 한다', async () => {
    await openApp(true, '/me');
    expect(await screen.findByText('정해 주세요')).toBeOnTheScreen();
  });

  it('친구찾기만 쓰는 회원에게는 이상형을 보여 주지 않는다', async () => {
    reply('get', '/api/auth/v1/members/me/modes', NEW_MEMBER_MODES);
    await openApp(true, '/me');
    await screen.findByText('친구찾기');
    expect(screen.getByRole('button', { name: '내 프로필' })).toBeOnTheScreen();
    expect(screen.queryByText('내 이상형')).toBeNull();
  });
});

describe('소개 새로 받기', () => {
  it('4명 이상도 모두 보여 주고, 생각이 비슷한 분류를 보여 준다', async () => {
    const members = Array.from({ length: 5 }, (_, i) => ({
      ...JIWOO,
      userUuid: `uuid-${i}`,
      nickname: `회원${i}`,
      similarCategories: i === 0 ? ['MONEY', 'NEW_CATEGORY'] : [],
    }));
    reply('get', '/api/auth/v1/recommendations', members);
    await openApp(true);
    expect(await screen.findAllByRole('button', { name: /프로필 보기/ })).toHaveLength(5);
    expect(screen.getAllByText('생각이 비슷해요')).toHaveLength(1);
    expect(screen.getByText('돈')).toBeOnTheScreen();
  });

  it('홈으로 돌아오면 다시 받는다', async () => {
    const calls = reply('get', '/api/auth/v1/recommendations', [JIWOO]);
    const press = await openApp(true);
    await press.press(await screen.findByRole('button', { name: '지우, 29세 프로필 보기' }));
    await screen.findByText('주말이면 새로운 카페를 찾아다녀요.');
    const before = calls.length;
    await act(() => router.dismissTo('/'));
    await waitFor(() => expect(calls.length).toBeGreaterThan(before));
  });
});

describe('채팅 신호', () => {
  const ROOMS = '/api/auth/v1/chat-rooms';

  const openSocket = async () => {
    await waitFor(() => expect(FakeWebSocket.instances).toHaveLength(1));
    await act(() => FakeWebSocket.last.serverOpens());
  };

  it('보고 있는 방의 신호면 새 대화를 이어 받아 한 번만 보여 준다', async () => {
    let hasNew = false;
    const after: string[] = [];
    server.use(
      http.get(API(`${ROOMS}/:roomId/messages`), ({ request }) => {
        const value = new URL(request.url).searchParams.get('after');
        if (value) after.push(value);
        const messages = value ? (hasNew ? [chatMessage(13)] : []) : [chatMessage(12)];
        return HttpResponse.json(
          ok({ messages, hasMore: false, partnerReadMessageId: 0, sendable: true }),
        );
      }),
    );
    await openApp(true, '/chats/7');
    await screen.findByText('대화 12');
    await openSocket();
    await waitFor(() => expect(after.length).toBeGreaterThan(0));
    hasNew = true;
    await act(() => FakeWebSocket.last.serverSends({ type: 'NEW_MESSAGE', roomId: 7 }));
    expect(await screen.findByText('대화 13', {}, { timeout: 2_000 })).toBeOnTheScreen();
    await act(() => FakeWebSocket.last.serverSends({ type: 'READ', roomId: 7 }));
    await waitFor(() => expect(after.at(-1)).toBe('13'));
    expect(screen.getAllByText('대화 13')).toHaveLength(1);
  });

  it('보고 있지 않은 방의 신호면 켜 둔 모드의 채팅방 목록을 모두 다시 받는다', async () => {
    const calls = reply('get', ROOMS, []);
    await openApp(true);
    await screen.findByText('오늘의 소개');
    await openSocket();
    await waitFor(() => expect(calls.length).toBeGreaterThan(3));
    const before = calls.length;
    await act(() => FakeWebSocket.last.serverSends({ type: 'NEW_MESSAGE', roomId: 99 }));
    await waitFor(() => expect(calls.length).toBe(before + 2));
  });

  it('앱이 뒤로 가면 끊고, 돌아오면 다시 연결하고, 로그아웃되면 끊는다', async () => {
    // 테스트 환경의 AppState 는 가짜라, 등록된 함수를 직접 부른다
    const listeners = jest.mocked(AppState.addEventListener);
    listeners.mockClear();
    await openApp(true);
    await screen.findByText('오늘의 소개');
    await openSocket();
    const change = (state: 'active' | 'background') =>
      act(() =>
        listeners.mock.calls.forEach(([type, listener]) => type === 'change' && listener(state)),
      );
    const first = FakeWebSocket.last;
    await change('background');
    expect(first.close).toHaveBeenCalledTimes(1);
    await change('active');
    await waitFor(() => expect(FakeWebSocket.instances).toHaveLength(2));
    await act(() => FakeWebSocket.last.serverOpens());
    await act(() => eventBus.emit('auth:sessionExpired', {}));
    expect(FakeWebSocket.last.close).toHaveBeenCalledTimes(1);
  });

  it('가입 승인 전이면 연결하지 않는다', async () => {
    reply('get', '/api/auth/v1/members/me/approval', {
      approval: 'WAITING',
      rejectedReason: null,
      rejectedAt: null,
    });
    await openApp(true);
    await screen.findByText('가입을 확인하고 있어요');
    expect(FakeWebSocket.instances).toHaveLength(0);
  });
});

describe('메뉴 화면', () => {
  it.each([
    ['/me', '길동이'],
    ['/chats', '내일 카페 어때요?'],
    ['/chats/7', '대화 12'],
    ['/preference', '모두 상관없음으로'],
    ['/modes', '소개팅/맞선'],
    ['/approval', '가입이 승인되었어요'],
    ['/sanctions', '받은 제재가 없습니다.'],
    ['/blocks', '차단한 회원이 없습니다.'],
    ['/notifications', '받은 알림이 없습니다.'],
    ['/inquiries', '사진이 올라가지 않아요'],
    ['/inquiries/3', 'JPEG 사진으로 다시 올려 주세요.'],
    ['/profile-edit', '연 소득'],
    ['/photos', '아직 올린 사진이 없습니다.'],
    ['/settings', '마케팅 정보 수신'],
  ])('%s 를 연다', async (url, text) => {
    await openApp(true, url);
    expect(await screen.findByText(text)).toBeOnTheScreen();
  });
});
