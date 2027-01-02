import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { reply, replyError } from '@/test/msw/reply';
import { DATE_MODES, MATCH_MODES, NEW_MEMBER_MODES } from '@/test/msw/samples';
import { renderWithProviders } from '@/test/render';
import { useModes } from '../hooks/useAccount';
import type { Modes, ServiceMode } from '../model/types';
import { ModeForm } from './ModeForm';

const MODES = '/api/member/v1/members/me/modes';

const onOpen = jest.fn();

/** 실제 화면처럼 서버에서 다시 받은 내 모드로 그린다 */
function TestForm({ initial }: { initial: Modes }) {
  const { data } = useModes();
  return <ModeForm modes={data ?? initial} onOpen={onOpen} />;
}

const missing = (serviceMode: ServiceMode, ...missingItems: string[]) => [
  { serviceMode, missingItems },
];

/** 테스트 환경의 Android 스위치는 켜짐을 `on` 으로 갖는다 */
const isSwitchOn = (name: string) => screen.getByLabelText(name).props.on;

async function openForm(modes: Modes) {
  reply('get', MODES, modes);
  const friend = reply('put', `${MODES}/FRIEND`, modes);
  const dating = reply('put', `${MODES}/DATING`, modes);
  const { user } = await renderWithProviders(<TestForm initial={modes} />);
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
    await waitFor(() => expect(dating[0]?.body).toEqual({ enabled: true, serviceMode: 'MATCH' }));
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
      code: 'MEMBER-400-18',
      message: '나이에 맞지 않는 서비스입니다.',
    });
    await toggle('소개팅/맞선', true);
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    expect(await screen.findByText('나이에 맞지 않는 서비스입니다.')).toBeOnTheScreen();
  });

  it('항목이 모자라면 켜지 않고, 채울 화면을 열어 준다', async () => {
    const { user, dating, toggle } = await openForm({
      ...NEW_MEMBER_MODES,
      requirements: missing('MATCH', 'PHOTO', 'INCOME', 'NEW_ITEM'),
    });
    await toggle('소개팅/맞선', true);
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    expect(screen.getByText('맞선을 이용하려면 아래 항목을 채워 주세요.')).toBeOnTheScreen();
    expect(isSwitchOn('소개팅/맞선')).toBe(false);
    expect(dating).toHaveLength(0);
    await user.press(screen.getByRole('button', { name: '내 프로필, 소득, 그 밖의 항목' }));
    expect(onOpen).toHaveBeenLastCalledWith('profile', 'MATCH');
  });

  it('쓰던 서비스를 바꿀 때 모자라면 원래 서비스를 그대로 둔다', async () => {
    const { user, dating } = await openForm({
      ...DATE_MODES,
      requirements: missing('MATCH', 'INCOME'),
    });
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    expect(screen.getByRole('button', { name: '내 프로필, 소득' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: '소개팅' })).toBeChecked();
    expect(dating).toHaveLength(0);
  });

  it('이미 켰는데 모자라면 소개가 멈췄다고 알린다', async () => {
    await openForm({ ...DATE_MODES, requirements: missing('DATE', 'PREFERENCE') });
    expect(screen.getByText(/소개가 멈췄어요/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: /^내 이상형/ })).toBeOnTheScreen();
  });

  it('서버가 항목이 모자라다고 거절하면 다시 받아 보여 주고 꺼진 상태로 둔다', async () => {
    const { user, toggle } = await openForm(NEW_MEMBER_MODES);
    await toggle('소개팅/맞선', true);
    replyError('put', `${MODES}/DATING`, 400, {
      code: 'MEMBER-400-14',
      message: '항목이 모자랍니다.',
    });
    reply('get', MODES, { ...NEW_MEMBER_MODES, requirements: missing('DATE', 'HOBBY') });
    await user.press(screen.getByRole('radio', { name: '소개팅' }));
    expect(await screen.findByRole('button', { name: '내 프로필, 관심사' })).toBeOnTheScreen();
    expect(isSwitchOn('소개팅/맞선')).toBe(false);
  });

  it('다른 기기에서 먼저 꺼서 거절되면 이유를 알리고 켜진 상태로 돌아온다', async () => {
    const { user, toggle } = await openForm(DATE_MODES);
    replyError('put', `${MODES}/FRIEND`, 400, {
      code: 'MEMBER-400-15',
      message: '하나는 켜 두어야 합니다.',
    });
    reply('get', MODES, NEW_MEMBER_MODES);
    await toggle('친구찾기', false);
    await user.press(await screen.findByRole('button', { name: '끄기' }));
    expect(await screen.findByText('하나는 켜 두어야 합니다.')).toBeOnTheScreen();
    await waitFor(() => expect(isSwitchOn('소개팅/맞선')).toBe(false));
    expect(isSwitchOn('친구찾기')).toBe(true);
  });
});

describe('ModeForm 소개팅 신청', () => {
  const APPLICATION = '/api/member/v1/members/me/dating-application';
  const application = {
    status: null,
    approved: false,
    rejectType: null,
    rejectedReason: null,
    appliedAt: null,
    reapplyAvailableOn: null,
    appealStatus: null,
  };
  const off: Modes = { ...DATE_MODES, datingEnabled: false, requirements: [] };

  it('승인 전이면 켜는 대신 신청한다', async () => {
    reply('get', APPLICATION, application);
    reply('put', '/api/member/v1/members/me/service-mode', null);
    const requested = reply('post', APPLICATION, application);
    const { user, dating, toggle } = await openForm(off);
    await waitFor(() => expect(screen.getByLabelText('소개팅/맞선')).toBeEnabled());
    await toggle('소개팅/맞선', true);
    await user.press(screen.getByRole('radio', { name: '소개팅' }));
    await user.press(await screen.findByRole('button', { name: '소개팅 신청하기' }));
    await waitFor(() => expect(requested).toHaveLength(1));
    expect(dating).toHaveLength(0);
  });

  it('심사 중이면 누르지 않아도 상태와 취소 버튼을 보여 준다', async () => {
    reply('get', APPLICATION, { ...application, status: 'WAITING' });
    await openForm(off);
    expect(await screen.findByText('소개팅 신청을 확인하고 있어요.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '신청 취소' })).toBeOnTheScreen();
  });

  it('영구 반려면 다시 신청 대신 이의 폼을 보여 준다', async () => {
    reply('get', APPLICATION, { ...application, status: 'REJECTED', rejectType: 'PERMANENT' });
    await openForm(off);
    expect(await screen.findByRole('button', { name: '이의 보내기' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: '다시 신청하기' })).toBeNull();
  });
});

describe('ModeForm 맞선 신청', () => {
  it('승인이 없으면 맞선을 켜지 않고, 아직 신청할 수 없다고 알린다', async () => {
    reply('get', '/api/member/v1/members/me/match-application', {
      status: null,
      approved: false,
      rejectType: null,
      rejectedReason: null,
      appliedAt: null,
      reapplyAvailableOn: null,
      appealStatus: null,
    });
    const { user, dating } = await openForm({ ...DATE_MODES, requirements: [] });
    await waitFor(() => expect(screen.getByRole('radio', { name: '맞선' })).toBeEnabled());
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    expect(await screen.findByText(/아직은 신청할 수 없습니다/)).toBeOnTheScreen();
    expect(dating).toHaveLength(0);
    // 켜져 있는 것은 여전히 소개팅이고, 끌 수 있어야 한다
    expect(screen.getByRole('radio', { name: '소개팅' })).toBeChecked();
    await fireEvent(screen.getByLabelText('소개팅/맞선'), 'valueChange', false);
    expect(await screen.findByRole('button', { name: '끄기' })).toBeOnTheScreen();
  });
});
