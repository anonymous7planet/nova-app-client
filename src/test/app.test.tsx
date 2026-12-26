/** 앱 전체 흐름: 로그인 상태에 따라 열리는 화면이 바뀌는지, 화면끼리 이어지는지 검사한다 */
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { eventBus } from '@/shared/lib/eventBus';
import { tokenInfo } from './msw/fixtures';
import { reply } from './msw/reply';
import { HARIN, JIWOO, MATCH_MODE, onePage, TODAY_SURVEY } from './msw/samples';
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
    expect(sent[0]?.body).toEqual({ userUuid: JIWOO.userUuid });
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
    reply('get', '/api/auth/v1/members/me/service-mode', MATCH_MODE);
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

  it('내 답변 화면을 연다', async () => {
    reply('get', '/api/auth/v1/surveys/answers', onePage([]));
    await openApp(true, '/survey-answers');
    expect(await screen.findByText('아직 답한 질문이 없습니다.')).toBeOnTheScreen();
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

describe('메뉴 화면', () => {
  it.each([
    ['/me', '길동이'],
    ['/chats', '내일 카페 어때요?'],
    ['/chats/7', '대화 12'],
    ['/preference', '최소 나이'],
    ['/service-mode', '맞선'],
    ['/approval', '가입이 승인되었어요'],
    ['/sanctions', '받은 제재가 없습니다.'],
    ['/blocks', '차단한 회원이 없습니다.'],
    ['/notifications', '받은 알림이 없습니다.'],
    ['/inquiries', '사진이 올라가지 않아요'],
    ['/inquiries/3', 'JPEG 사진으로 다시 올려 주세요.'],
    ['/profile-edit', '거주지'],
    ['/photos', '아직 올린 사진이 없습니다.'],
    ['/settings', '마케팅 정보 수신'],
  ])('%s 를 연다', async (url, text) => {
    await openApp(true, url);
    expect(await screen.findByText(text)).toBeOnTheScreen();
  });
});
