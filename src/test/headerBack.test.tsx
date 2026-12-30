/** 뒤로가기: 화면 목록을 돌며 주소로 바로 열어도 버튼이 있고 위 화면으로 가는지 검사한다 */
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { getMockContext } from 'expo-router/build/testing-library/mock-config.js';
import { useAuthStore } from '@/features/auth';
import { PARENT_ROUTES } from '@/providers/parentRoute';
import { tokenStore } from '@/shared/auth/tokenStore';
import { tokenInfo } from './msw/fixtures';
import { reply } from './msw/reply';
import { JIWOO } from './msw/samples';
import { renderApp } from './renderApp';

const user = { email: 'user@nova.com', name: '홍길동', gender: 'M' } as const;
const BACK = { name: '뒤로가기' };

type SessionType = 'member' | 'guest' | 'newMember';

async function openApp(initialUrl: string, session: SessionType = 'member') {
  const isLoggedIn = session !== 'guest';
  useAuthStore.setState({
    user: isLoggedIn ? user : null,
    status: 'checking',
    needsProfile: session === 'newMember',
  });
  if (isLoggedIn) tokenStore.setTokens(tokenInfo('saved'));
  await renderApp(initialUrl);
  return userEvent.setup();
}

it('모든 화면에 위 화면이 정해져 있다 (새 화면을 빠뜨리지 않게)', () => {
  const routes = getMockContext('./src/app')
    .keys()
    .map((file: string) => file.replace(/^\.\//, '').replace(/\.tsx$/, ''))
    .filter((route: string) => !route.endsWith('_layout') && !route.startsWith('(tabs)/'));
  expect(Object.keys(PARENT_ROUTES).toSorted()).toEqual([...routes, '(tabs)'].toSorted());
});

describe('이전 화면이 없을 때 뒤로가기', () => {
  it.each<[string, string, SessionType?]>([
    [`/members/${JIWOO.userUuid}`, '/'],
    [`/report/${JIWOO.userUuid}`, `/members/${JIWOO.userUuid}`],
    [`/report/${JIWOO.userUuid}?from=chat`, '/chats'],
    ['/chats/7', '/chats'],
    ['/notifications', '/'],
    ['/profile-edit', '/me'],
    ['/profile-edit/basic', '/profile-edit'],
    ['/photos', '/me'],
    ['/preference', '/me'],
    ['/preference/hobby', '/preference'],
    ['/modes', '/me'],
    ['/survey', '/'],
    ['/survey-answers', '/me'],
    ['/approval', '/me'],
    ['/sanctions', '/me'],
    ['/blocks', '/me'],
    ['/password', '/settings'],
    ['/withdraw', '/settings'],
    ['/withdraw', '/profile-setup', 'newMember'],
    ['/inquiries', '/me'],
    ['/inquiries/new', '/inquiries'],
    ['/inquiries/3', '/inquiries'],
    ['/signup', '/login', 'guest'],
    ['/reset-password', '/login', 'guest'],
    ['/notices', '/me'],
    ['/notices', '/login', 'guest'],
    ['/notices', '/profile-setup', 'newMember'],
    ['/notices/1', '/notices'],
    ['/settings', '/me'],
    ['/settings', '/login', 'guest'],
    ['/error', '/'],
    ['/no-such-page', '/'],
  ])('%s 에서 누르면 %s 로 간다', async (url, parent, session: SessionType = 'member') => {
    const press = await openApp(url, session);
    await press.press(await screen.findByRole('button', BACK));
    await waitFor(() => expect(screen).toHavePathname(parent));
  });

  it('위 화면에서도 이어서 올라간다', async () => {
    const press = await openApp('/preference/hobby');
    await press.press(await screen.findByRole('button', BACK));
    await waitFor(() => expect(screen).toHavePathname('/preference'));
    await press.press(await screen.findByRole('button', BACK));
    await waitFor(() => expect(screen).toHavePathname('/me'));
  });
});

it('이전 화면이 있으면 위 화면이 아니라 이전 화면으로 간다', async () => {
  const press = await openApp('/me');
  await screen.findByText('길동이');
  await act(() => router.push('/notices/1'));
  await press.press(await screen.findByRole('button', BACK));
  await waitFor(() => expect(screen).toHavePathname('/me'));
});

describe('뒤로가기를 두지 않는 화면', () => {
  it.each<[string, string, SessionType]>([
    ['로그인', '/login', 'guest'],
    ['프로필 이어서 입력', '/profile-setup', 'newMember'],
  ])('%s', async (_, url, session) => {
    await openApp(url, session);
    await waitFor(() => expect(screen).toHavePathname(url));
    expect(screen.queryByRole('button', BACK)).toBeNull();
  });

  it('심사 중 안내가 뜬 하단 탭 화면', async () => {
    reply('get', '/api/member/v1/members/me/approval', {
      approval: 'WAITING',
      rejectedReason: null,
      rejectedAt: null,
    });
    await openApp('/');
    await screen.findByText('가입을 확인하고 있어요');
    expect(screen.queryByRole('button', BACK)).toBeNull();
  });
});
