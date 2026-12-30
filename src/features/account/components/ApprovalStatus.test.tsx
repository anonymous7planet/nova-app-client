import { screen, userEvent, waitFor } from '@testing-library/react-native';
import { reply } from '@/test/msw/reply';
import { renderWithProviders } from '@/test/render';
import type { Approval } from '../model/types';
import { ApprovalStatus } from './ApprovalStatus';

const rejected = (values: Partial<Approval>): Approval => ({
  approval: 'REJECTED',
  rejectedReason: '사진이 흐립니다.',
  rejectedAt: '2026-12-24 10:00:00',
  rejectType: 'RETRY',
  reapplyAvailableOn: null,
  appealStatus: null,
  ...values,
});

const button = (name: string) => screen.queryByRole('button', { name });

describe('ApprovalStatus', () => {
  it('바로 재신청이면 다시 신청 버튼을 누를 수 있다', async () => {
    await renderWithProviders(<ApprovalStatus approval={rejected({})} />);
    expect(button('다시 신청하기')).toBeEnabled();
  });

  it('30일 반려는 날짜 전에는 버튼이 꺼지고 날짜를 알려 준다', async () => {
    const approval = rejected({ rejectType: 'DAYS30', reapplyAvailableOn: '2999-01-01' });
    await renderWithProviders(<ApprovalStatus approval={approval} />);
    expect(screen.getByText(/2999-01-01부터 다시 신청/)).toBeOnTheScreen();
    expect(button('다시 신청하기')).toBeDisabled();
  });

  it('30일 반려도 날짜가 지나면 버튼이 켜진다', async () => {
    const approval = rejected({ rejectType: 'DAYS30', reapplyAvailableOn: '2000-01-01' });
    await renderWithProviders(<ApprovalStatus approval={approval} />);
    expect(button('다시 신청하기')).toBeEnabled();
  });

  it('영구 반려는 다시 신청 대신 이의를 보낸다', async () => {
    const calls = reply('post', '/api/member/v1/members/me/approval/appeal', rejected({}));
    await renderWithProviders(<ApprovalStatus approval={rejected({ rejectType: 'PERMANENT' })} />);
    expect(button('다시 신청하기')).toBeNull();
    expect(button('프로필 고치기')).toBeNull();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/이의 내용/), '본인 사진이 맞습니다');
    await user.press(screen.getByRole('button', { name: '이의 보내기' }));
    await waitFor(() => expect(calls).toHaveLength(1));
  });

  it('이의를 이미 냈으면 폼 대신 처리 상태를 보여 준다', async () => {
    const approval = rejected({ rejectType: 'PERMANENT', appealStatus: 'WAITING' });
    await renderWithProviders(<ApprovalStatus approval={approval} />);
    expect(screen.getByText('이의를 확인하고 있어요.')).toBeOnTheScreen();
    expect(button('이의 보내기')).toBeNull();
  });
});
