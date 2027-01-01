/** 사진 화면: 올릴 때와 올린 뒤에 증명사진을 정하는 흐름을 검사한다 */
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { pickImages } from '@/shared/files';
import { fail, tokenInfo } from './msw/fixtures';
import { API } from './msw/handlers';
import { reply } from './msw/reply';
import { DATE_MODES, JIWOO, NEW_MEMBER_MODES } from './msw/samples';
import { server } from './msw/server';
import { renderApp } from './renderApp';

jest.mock('@/shared/files', () => ({
  ...jest.requireActual<object>('@/shared/files'),
  pickImages: jest.fn(),
}));

const PHOTOS = '/api/member/v1/members/me/profile-images';
const MODES = '/api/member/v1/members/me/modes';

const picked = (name: string) => ({
  uri: `file:///${name}`,
  name,
  type: 'image/jpeg',
  size: 3,
  file: new File(['abc'], name, { type: 'image/jpeg' }),
});
const saved = (idPhoto: number | null) =>
  [1, 2, 3].map((imageId) => ({
    imageId,
    sortOrder: imageId,
    isMain: imageId === 1 ? 'Y' : 'N',
    isIdPhoto: imageId === idPhoto ? 'Y' : 'N',
    url: `/api/member/v1/profile-images/${imageId}`,
  }));

async function openApp(url = '/photos') {
  useAuthStore.setState({
    user: { email: 'user@nova.com', name: '홍길동', gender: 'M' },
    status: 'checking',
  });
  tokenStore.setTokens(tokenInfo('saved'));
  await renderApp(url);
  return userEvent.setup();
}
async function addPhotos(user: ReturnType<typeof userEvent.setup>, ...names: string[]) {
  jest.mocked(pickImages).mockResolvedValue(names.map(picked));
  await user.press(await screen.findByRole('button', { name: '사진 추가' }));
}
const idPhotoChoice = (number: number) =>
  screen.findByRole('checkbox', { name: `사진 ${number} 증명사진으로 정하기` });
const uploadButton = (count: number) =>
  screen.getByRole('button', { name: `사진 ${count}장 올리기` });

describe('사진 올리기', () => {
  it('고르기 전에는 장수 없이 "사진 올리기"만 보이고, 고르면 바뀐다는 안내가 나온다', async () => {
    const user = await openApp();
    expect(await screen.findByRole('button', { name: '사진 올리기' })).toBeDisabled();
    expect(screen.queryByText('새로 올리면 지금 사진이 모두 바뀝니다.')).toBeNull();

    await addPhotos(user, 'a.jpg', 'b.jpg', 'c.jpg');
    expect(await screen.findByText('새로 올리면 지금 사진이 모두 바뀝니다.')).toBeOnTheScreen();
    expect(uploadButton(3)).toBeOnTheScreen();
  });

  it('소개팅/맞선 회원은 증명사진을 정해야 올릴 수 있고, 순서를 바꿔도 고른 사진을 따라간다', async () => {
    const sent = reply('put', PHOTOS, saved(1));
    const user = await openApp();
    await screen.findByText(/소개팅\/맞선은 증명사진 1장이 필요/);
    await addPhotos(user, 'a.jpg', 'b.jpg', 'c.jpg');
    expect(await screen.findByText('증명사진을 1장 정해 주세요.')).toBeOnTheScreen();
    expect(uploadButton(3)).toBeDisabled();

    await user.press(await idPhotoChoice(2));
    await user.press(screen.getByRole('button', { name: '사진 2 앞으로 옮기기' }));
    expect(await idPhotoChoice(1)).toBeChecked();
    await user.press(uploadButton(3));
    await waitFor(() => expect(sent).toHaveLength(1));
    const form = sent[0]?.body as FormData;
    expect(form.get('idPhotoOrder')).toBe('1');
    expect(form.getAll('files').map((file) => (file as File).name)).toEqual([
      'b.jpg',
      'a.jpg',
      'c.jpg',
    ]);
  });

  it('증명사진으로 정한 사진을 빼면 다시 정해야 한다', async () => {
    const user = await openApp();
    await screen.findByText(/소개팅\/맞선은 증명사진 1장이 필요/);
    await addPhotos(user, 'a.jpg', 'b.jpg', 'c.jpg', 'd.jpg');
    await user.press(await idPhotoChoice(4));
    expect(uploadButton(4)).toBeEnabled();
    await user.press(screen.getByRole('button', { name: '사진 4 삭제' }));
    expect(uploadButton(3)).toBeDisabled();
  });

  it('친구찾기만 쓰면 증명사진 없이 올리고, 순서 값을 보내지 않는다', async () => {
    reply('get', MODES, NEW_MEMBER_MODES);
    const sent = reply('put', PHOTOS, saved(null));
    const user = await openApp();
    await screen.findByText(/켜려면 증명사진 1장이 필요/);
    await addPhotos(user, 'a.jpg', 'b.jpg');
    expect(await screen.findByText('사진을 3~5장 골라 주세요.')).toBeOnTheScreen();
    expect(uploadButton(2)).toBeDisabled();
    await addPhotos(user, 'c.jpg');
    await user.press(await screen.findByRole('button', { name: '사진 3장 올리기' }));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect((sent[0]!.body as FormData).has('idPhotoOrder')).toBe(false);
  });
});

describe('올린 사진', () => {
  it('다른 사진을 증명사진으로 바꾼다', async () => {
    reply('get', PHOTOS, saved(2));
    const sent = reply('put', `${PHOTOS}/3/id-photo`, saved(3));
    const user = await openApp();
    await user.press(await screen.findByRole('button', { name: '사진 3 증명사진으로 정하기' }));
    expect(await screen.findByText('증명사진을 정했습니다.')).toBeOnTheScreen();
    expect(sent).toHaveLength(1);
    expect(screen.queryByRole('button', { name: '사진 3 증명사진으로 정하기' })).toBeNull();
    expect(screen.getByRole('button', { name: '사진 2 증명사진으로 정하기' })).toBeOnTheScreen();
  });

  it('그사이 없어진 사진이면 목록을 다시 받는다', async () => {
    const calls = reply('get', PHOTOS, saved(null));
    server.use(
      http.put(API(`${PHOTOS}/:id/id-photo`), () =>
        HttpResponse.json(fail({ code: 'MEMBER-404-02', message: '사진을 찾을 수 없습니다.' }), {
          status: 404,
        }),
      ),
    );
    const user = await openApp();
    await user.press(await screen.findByRole('button', { name: '사진 1 증명사진으로 정하기' }));
    expect(await screen.findByText('사진을 찾을 수 없습니다.')).toBeOnTheScreen();
    await waitFor(() => expect(calls.length).toBeGreaterThan(1));
  });

  it('증명사진이 모자라면 내 모드에서 사진 화면으로 보낸다', async () => {
    reply('get', MODES, {
      ...DATE_MODES,
      requirements: [{ serviceMode: 'DATE', missingItems: ['ID_PHOTO'] }],
    });
    const user = await openApp('/modes');
    await user.press(await screen.findByRole('button', { name: '프로필 사진, 증명사진 1장' }));
    await waitFor(() => expect(screen).toHavePathname('/photos'));
  });

  it('다른 회원의 증명사진에도 표시한다', async () => {
    await openApp(`/members/${JIWOO.userUuid}`);
    expect(await screen.findByText('증명사진')).toBeOnTheScreen();
  });
});
