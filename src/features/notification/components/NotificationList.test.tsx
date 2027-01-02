import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { reply } from '@/test/msw/reply';
import { JIWOO, notification } from '@/test/msw/samples';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { NotificationList } from './NotificationList';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  ...jest.requireActual<object>('expo-router'),
  useRouter: () => ({ push: mockPush }),
}));

const LIST = '/api/member/v1/notifications';
const READ = `${LIST}/read`;

describe('NotificationList', () => {
  it('모르는 종류는 건너뛰고, 가장 최근 번호까지 읽음 처리한다', async () => {
    const read = reply('post', READ, null);
    reply('get', LIST, {
      notifications: [
        notification(9, 'NEW_KIND_FROM_SERVER'),
        notification(8, 'FRIEND_ACCEPTED', { member: JIWOO, referenceId: 7 }),
      ],
      unreadCount: 2,
      nextBefore: null,
    });
    const { user } = await renderWithProviders(<NotificationList />);
    await user.press(await screen.findByText('지우님과 친구가 되었습니다.'));
    expect(mockPush).toHaveBeenCalledWith('/chats/7');
    expect(screen.getAllByRole('button')).toHaveLength(1);
    await waitFor(() => expect(read.map(({ body }) => body)).toEqual([{ notificationId: 9 }]));
  });

  it('문의 답변 알림을 누르면 그 문의를 연다', async () => {
    reply('get', LIST, {
      notifications: [notification(3, 'INQUIRY_ANSWERED', { referenceId: 12 })],
      unreadCount: 0,
      nextBefore: null,
    });
    const { user } = await renderWithProviders(<NotificationList />);
    await user.press(await screen.findByText('문의에 답변이 달렸습니다.'));
    expect(mockPush).toHaveBeenCalledWith('/inquiries/12');
  });

  it('새 소개 알림을 누르면 소개된 회원의 프로필을 연다', async () => {
    reply('get', LIST, {
      notifications: [notification(5, 'NEW_RECOMMENDATION', { member: JIWOO })],
      unreadCount: 0,
      nextBefore: null,
    });
    const { user } = await renderWithProviders(<NotificationList />);
    await user.press(await screen.findByText('새로운 회원 지우님이 소개됐어요.'));
    expect(mockPush).toHaveBeenCalledWith('/members/uuid-jiwoo');
  });

  it.each([
    ['NEW_CHAT', '새 대화가 있어요.', '/chats/7'],
    ['TODAY_RECOMMENDATION', '오늘의 소개가 도착했어요.', '/'],
    ['TODAY_SURVEY', '오늘의 맞선 질문이 열렸어요.', '/survey'],
    ['MATCH_APPROVED', '맞선이 승인되었습니다.', '/modes'],
    ['CHAT_ENDING', '말이 없는 대화가 곧 끝나요.', '/chats/7'],
    ['INACTIVITY', '23일 동안 접속하지 않으셨어요.', '/'],
  ])('%s 알림을 누르면 그 화면으로 간다', async (type, message, href) => {
    reply('get', LIST, {
      notifications: [
        notification(6, type, {
          referenceId: type.includes('CHAT') ? 7 : type === 'INACTIVITY' ? 23 : null,
        }),
      ],
      unreadCount: 0,
      nextBefore: null,
    });
    const { user } = await renderWithProviders(<NotificationList />);
    await user.press(await screen.findByText(message));
    expect(mockPush).toHaveBeenCalledWith(href);
  });

  it('nextBefore 로 지난 알림을 이어 받는다', async () => {
    server.use(
      http.get(API(LIST), ({ request }) => {
        const before = new URL(request.url).searchParams.get('before');
        return HttpResponse.json(
          ok({
            notifications: [
              before === null ? notification(20, 'SANCTIONED') : notification(4, 'SIGNUP_APPROVED'),
            ],
            unreadCount: 0,
            nextBefore: before === null ? 20 : null,
          }),
        );
      }),
    );
    await renderWithProviders(<NotificationList />);
    await fireEvent(await screen.findByText(/이용 제재를 받았습니다/), 'endReached');
    expect(await screen.findByText('가입이 승인되었습니다.')).toBeOnTheScreen();
  });
});
