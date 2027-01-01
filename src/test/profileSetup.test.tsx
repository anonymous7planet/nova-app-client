/** 계정만 만들고 프로필을 저장하지 않은 회원: 이어서 입력하고 시작하기 */
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/features/auth';
import { profileDraft, type ProfileDraft } from '@/features/signup';
import { NovaApiError } from '@/shared/api/NovaApiError';
import { tokenStore } from '@/shared/auth/tokenStore';
import { pickImages } from '@/shared/files';
import { useDialogStore } from '@/shared/ui/dialog/dialogStore';
import { fail, tokenInfo } from './msw/fixtures';
import { reply, replyError } from './msw/reply';
import { NEW_MEMBER_MODES } from './msw/samples';
import { renderApp } from './renderApp';

jest.mock('@/shared/files', () => ({
  ...jest.requireActual<object>('@/shared/files'),
  pickImages: jest.fn(),
}));

const PHOTO = {
  uri: 'file:///me.jpg',
  name: 'me.jpg',
  type: 'image/jpeg',
  size: 3,
  file: new File(['abc'], 'me.jpg', { type: 'image/jpeg' }),
};
const PROFILE = '/api/member/v1/members/me/profile';
const MODES = '/api/member/v1/members/me/modes';
const VALUES: ProfileDraft['values'] = {
  photos: [1, 2, 3].map((number) => ({ ...PHOTO, uri: `file:///me${number}.jpg` })),
  nickname: '길동이',
  hobbies: ['TRAVEL'],
};

async function openApp(needsProfile: boolean) {
  useAuthStore.setState({
    user: { email: 'user@nova.com', name: '홍길동', gender: 'M' },
    status: 'checking',
    needsProfile,
  });
  tokenStore.setTokens(tokenInfo('saved'));
  await renderApp('/');
  return userEvent.setup();
}

const serverError = (code: string, message: string) =>
  new NovaApiError({
    status: 409,
    error: { ...fail({ code, message }).error!, displayType: 'TOAST' },
  });

afterEach(() => {
  profileDraft.clear();
  useAuthStore.setState({ needsProfile: false });
});

describe('프로필이 없는 회원', () => {
  it('서버가 프로필이 없다고 하면 경고창 없이 프로필 입력 화면이 열린다', async () => {
    replyError('get', MODES, 403, { code: 'MEMBER-403-04', displayType: 'ALERT' });
    await openApp(false);
    expect(await screen.findByText(/프로필을 저장하면 가입 심사가 시작돼요/)).toBeOnTheScreen();
    expect(screen).toHavePathname('/profile-setup');
    // 한 화면이라 단계를 표시하지 않는다
    expect(screen.queryByText(/단계/)).toBeNull();
    expect(screen.queryByLabelText('생년월일')).toBeNull();
    expect(useDialogStore.getState().queue).toHaveLength(0);
  });

  it('가입하다 닉네임이 겹쳤으면 그 칸부터 고쳐 저장하고 시작한다', async () => {
    const saved = reply('post', PROFILE, null);
    reply('get', MODES, NEW_MEMBER_MODES);
    profileDraft.save({
      values: VALUES,
      error: serverError('MEMBER-409-01', '이미 사용 중인 닉네임입니다.'),
    });
    const user = await openApp(true);
    expect(await screen.findByText('이미 사용 중인 닉네임입니다.')).toBeOnTheScreen();
    const nickname = screen.getByLabelText('닉네임');
    await user.clear(nickname);
    await user.type(nickname, '새길동');
    await user.press(screen.getByRole('button', { name: '저장하고 시작하기' }));
    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(saved).toHaveLength(1);
    const body = saved[0]?.body as FormData;
    expect(body.get('nickname')).toBe('새길동');
    expect(body.getAll('photos')).toHaveLength(3);
  });

  it('연결이 끊겨 저장하지 못했으면 입력한 값 그대로 다시 저장한다', async () => {
    const saved = reply('post', PROFILE, null);
    profileDraft.save({ values: VALUES, error: serverError('CLIENT-000-01', '연결 끊김') });
    const user = await openApp(true);
    await user.press(await screen.findByRole('button', { name: '저장하고 시작하기' }));
    await waitFor(() => expect(screen).toHavePathname('/'));
    const body = saved[0]?.body as FormData;
    expect(body.get('nickname')).toBe('길동이');
  });

  it('서버가 사진을 거절하면 사진 칸에 알려 주고, 다른 사진으로 바꿀 수 있다', async () => {
    const message = '사진 파일을 읽을 수 없습니다.';
    profileDraft.save({ values: VALUES, error: serverError('MEMBER-400-02', message) });
    const user = await openApp(true);
    expect(await screen.findByText(message)).toBeOnTheScreen();
    jest.mocked(pickImages).mockResolvedValue([{ ...PHOTO, type: 'image/gif' }]);
    await user.press(screen.getByRole('button', { name: '사진 3 삭제' }));
    await user.press(screen.getByRole('button', { name: '사진 추가' }));
    await user.press(screen.getByRole('button', { name: '저장하고 시작하기' }));
    expect(await screen.findByText('JPEG·PNG 사진만 올릴 수 있습니다.')).toBeOnTheScreen();
  });

  it('탈퇴 화면을 열었다가 돌아오면 입력하던 값이 남아 있다', async () => {
    const user = await openApp(true);
    await user.type(await screen.findByLabelText('닉네임'), '길동이');
    await user.press(screen.getByRole('link', { name: '탈퇴하기' }));
    expect(await screen.findByText(/6개월이 지나야/)).toBeOnTheScreen();
    expect(screen).toHavePathname('/withdraw');
    await act(() => router.back());
    expect(screen).toHavePathname('/profile-setup');
    expect(screen.getByLabelText('닉네임')).toHaveDisplayValue('길동이');
  });

  it('프로필 없이 탈퇴하면 로그인 화면으로 간다', async () => {
    const sent = reply('post', '/api/auth/v1/members/me/withdraw', null);
    const user = await openApp(true);
    await user.press(await screen.findByRole('link', { name: '탈퇴하기' }));
    await user.type(await screen.findByLabelText('비밀번호 확인'), 'Password1!');
    await user.press(screen.getByRole('button', { name: '탈퇴하기' }));
    await screen.findByText('정말 탈퇴할까요?');
    await user.press(screen.getAllByRole('button', { name: '탈퇴하기' }).at(-1)!);
    await waitFor(() => expect(screen).toHavePathname('/login'));
    expect(sent).toHaveLength(1);
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(useAuthStore.getState().needsProfile).toBe(false);
  });

  it('로그아웃할 수 있다', async () => {
    reply('post', '/api/auth/v1/logout', null);
    const user = await openApp(true);
    await user.press(await screen.findByRole('button', { name: '로그아웃' }));
    await waitFor(() => expect(screen).toHavePathname('/login'));
    expect(useAuthStore.getState().needsProfile).toBe(false);
  });
});
