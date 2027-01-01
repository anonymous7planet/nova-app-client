import { screen, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { localStore } from '@/shared/storage';
import { reply } from '@/test/msw/reply';
import { renderWithProviders } from '@/test/render';
import type { DisplayItem } from '../model/types';
import { DisplayBanners } from './DisplayBanners';
import { DisplayPopups } from './DisplayPopups';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  ...jest.requireActual<object>('expo-router'),
  useIsFocused: () => true,
  useRouter: () => ({ push: mockPush }),
}));

// 닫은 팝업은 앱을 끌 때까지 기억하므로, 테스트마다 다른 번호를 쓴다
let nextId = 1;
const item = (title: string, change: Partial<DisplayItem> = {}): DisplayItem => ({
  displayId: nextId++,
  shape: 'CENTER_POPUP',
  title,
  content: null,
  buttonText: null,
  linkUrl: null,
  ...change,
});
const serve = (popups: DisplayItem[], banners: DisplayItem[] = []) =>
  reply('get', '/api/system/v1/displays', { popups, banners });

describe('팝업', () => {
  it('받은 순서대로 하나씩 띄운다', async () => {
    const received = serve([item('첫 번째'), item('두 번째')]);
    const { user } = await renderWithProviders(<DisplayPopups />);
    expect(await screen.findByText('첫 번째')).toBeOnTheScreen();
    expect(screen.queryByText('두 번째')).toBeNull();
    await user.press(screen.getByRole('button', { name: '닫기' }));
    expect(await screen.findByText('두 번째')).toBeOnTheScreen();
    expect(received[0]?.url.search).toBe('?site=NOVA_APP&loggedIn=false');
  });

  it('"오늘 하루 보지 않기" 는 오늘만 숨긴다', async () => {
    const popup = item('안내');
    serve([popup]);
    const { user } = await renderWithProviders(<DisplayPopups />);
    await user.press(await screen.findByRole('button', { name: '오늘 하루 보지 않기' }));
    await waitFor(() => expect(screen.queryByText('안내')).toBeNull());
    expect(localStore.get('display.hidden')).toMatchObject({ ids: [popup.displayId] });
  });

  it('어제 숨긴 팝업은 다시 보인다', async () => {
    const popup = item('다시 안내');
    localStore.set('display.hidden', { date: '2020-01-01', ids: [popup.displayId] });
    serve([popup]);
    await renderWithProviders(<DisplayPopups />);
    expect(await screen.findByText('다시 안내')).toBeOnTheScreen();
  });
});

describe('배너 링크', () => {
  it.each([
    ['/notices/5', ['/notices/5'], []],
    ['https://nova.example/event', [], ['https://nova.example/event']],
    ['//evil.example', [], []],
    ['http://nova.example', [], []],
    ['javascript:alert(1)', [], []],
  ])('%s', async (linkUrl, pushed, opened) => {
    mockPush.mockClear();
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    openURL.mockClear();
    serve([], [item('배너', { shape: 'TOP_BANNER', linkUrl })]);
    const { user } = await renderWithProviders(<DisplayBanners />);
    await user.press(await screen.findByRole('button', { name: /배너/ }));
    expect(mockPush.mock.calls.flat()).toEqual(pushed);
    expect(openURL.mock.calls.flat()).toEqual(opened);
  });
});

describe('이미지 팝업·배너', () => {
  const image = { contentType: 'IMAGE', imageUrl: '/api/system/v1/displays/images/a.jpg' };

  it('글 대신 이미지를 보여 주고, 누르면 링크를 연다', async () => {
    mockPush.mockClear();
    serve([item('행사 안내', { ...image, content: '숨길 글', linkUrl: '/notices/5' })]);
    const { user } = await renderWithProviders(<DisplayPopups />);
    const button = await screen.findByRole('button', { name: '행사 안내' });
    expect(screen.queryByText('숨길 글')).toBeNull();
    await user.press(button);
    expect(mockPush).toHaveBeenCalledWith('/notices/5');
  });

  it('배너도 이미지를 누르면 링크를 연다', async () => {
    mockPush.mockClear();
    serve([], [item('띠 행사', { ...image, shape: 'TOP_BANNER', linkUrl: '/notices/7' })]);
    const { user } = await renderWithProviders(<DisplayBanners />);
    await user.press(await screen.findByRole('button', { name: '띠 행사' }));
    expect(screen.queryByText('띠 행사')).toBeNull();
    expect(mockPush).toHaveBeenCalledWith('/notices/7');
  });
});
