import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { reply } from '@/test/msw/reply';
import { renderWithProviders } from '@/test/render';
import { NotificationSettings } from './NotificationSettings';

const SETTINGS = '/api/member/v1/notifications/settings';
const ALL_ON = { meeting: true, friendChat: true, introduction: true, notice: true };

describe('NotificationSettings', () => {
  it('스위치를 끄면 네 가지를 모두 보내 저장한다', async () => {
    reply('get', SETTINGS, ALL_ON);
    const sent = reply('put', SETTINGS, { ...ALL_ON, friendChat: false });
    await renderWithProviders(<NotificationSettings />);
    await fireEvent(await screen.findByLabelText('친구·채팅'), 'valueChange', false);
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]?.body).toEqual({ ...ALL_ON, friendChat: false });
    // 저장한 값 위에 다음 변경이 쌓인다
    await waitFor(() => expect(screen.getByLabelText('공지')).toBeEnabled());
    await fireEvent(screen.getByLabelText('공지'), 'valueChange', false);
    await waitFor(() => expect(sent).toHaveLength(2));
    expect(sent[1]?.body).toEqual({ ...ALL_ON, friendChat: false, notice: false });
  });
});
