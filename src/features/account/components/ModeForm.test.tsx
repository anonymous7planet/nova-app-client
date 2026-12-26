import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { reply, replyError } from '@/test/msw/reply';
import { DATE_MODES, MATCH_MODES, NEW_MEMBER_MODES } from '@/test/msw/samples';
import { renderWithProviders } from '@/test/render';
import type { Modes } from '../model/types';
import { ModeForm } from './ModeForm';

const MODES = '/api/auth/v1/members/me/modes';

async function openForm(modes: Modes) {
  const friend = reply('put', `${MODES}/FRIEND`, modes);
  const dating = reply('put', `${MODES}/DATING`, modes);
  const { user } = await renderWithProviders(<ModeForm modes={modes} />);
  const toggle = (name: string, isOn: boolean) =>
    fireEvent(screen.getByLabelText(name), 'valueChange', isOn);
  return { user, friend, dating, toggle };
}

describe('ModeForm', () => {
  it('둘 다 되는 나이면 소개팅·맞선을 고른 뒤에 켠다', async () => {
    const { user, dating, toggle } = await openForm(NEW_MEMBER_MODES);
    expect(screen.queryByRole('radio')).toBeNull();
    await toggle('소개팅/맞선', true);
    // 꺼져 있을 때도 오는 `serviceMode` 를 고른 것으로 보여 주지 않는다
    expect(screen.getByRole('radio', { name: '소개팅' })).not.toBeChecked();
    expect(dating).toHaveLength(0);
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    await screen.findByText('내 모드를 바꿨습니다.');
    expect(dating[0]?.body).toEqual({ enabled: true, serviceMode: 'MATCH' });
  });

  it('고를 것이 하나면 바로 켠다', async () => {
    const { dating, toggle } = await openForm({ ...MATCH_MODES, datingEnabled: false });
    expect(screen.getByText(/맞선만 이용할 수 있어요/)).toBeOnTheScreen();
    await toggle('소개팅/맞선', true);
    await waitFor(() => expect(dating[0]?.body).toEqual({ enabled: true }));
  });

  it('켜 둔 채로 서비스를 바꾸고, 지금 서비스를 누르면 보내지 않는다', async () => {
    const { user, dating } = await openForm({ ...DATE_MODES, serviceMode: 'MATCH' });
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    await user.press(screen.getByRole('radio', { name: '소개팅' }));
    await screen.findByText('내 모드를 바꿨습니다.');
    expect(dating.map(({ body }) => body)).toEqual([{ enabled: true, serviceMode: 'DATE' }]);
  });

  it('끄기 전에 친구와 채팅은 남는다고 알린다', async () => {
    const { user, friend, toggle } = await openForm(DATE_MODES);
    await toggle('친구찾기', false);
    expect(await screen.findByText('새 소개만 멈추고 친구와 채팅은 남습니다.')).toBeOnTheScreen();
    expect(friend).toHaveLength(0);
    await user.press(screen.getByRole('button', { name: '끄기' }));
    await waitFor(() => expect(friend[0]?.body).toEqual({ enabled: false }));
  });

  it('하나만 켜져 있으면 끌 수 없다', async () => {
    const { friend, toggle } = await openForm(NEW_MEMBER_MODES);
    await toggle('친구찾기', false);
    expect(await screen.findByText('하나는 켜 두어야 해요')).toBeOnTheScreen();
    expect(friend).toHaveLength(0);
  });

  it('성별 때문에 켤 수 없으면 막고 이유를 보여 준다', async () => {
    await openForm({ ...NEW_MEMBER_MODES, datingAvailable: false });
    expect(screen.getByLabelText('소개팅/맞선')).toBeDisabled();
    expect(screen.getByText(/성별이 남성 또는 여성인 회원만/)).toBeOnTheScreen();
  });

  it('서버가 거절하면 이유를 보여 준다', async () => {
    const { user, toggle } = await openForm(NEW_MEMBER_MODES);
    replyError('put', `${MODES}/DATING`, 400, {
      code: 'AUTH-400-20',
      message: '나이에 맞지 않는 서비스입니다.',
    });
    await toggle('소개팅/맞선', true);
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    expect(await screen.findByText('나이에 맞지 않는 서비스입니다.')).toBeOnTheScreen();
  });
});
