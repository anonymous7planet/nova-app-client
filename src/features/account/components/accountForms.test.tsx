/** 계정 화면 폼: 비밀번호 변경, 탈퇴, 약관, 이용 서비스 */
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { tokenInfo } from '@/test/msw/fixtures';
import { reply, replyError } from '@/test/msw/reply';
import { FRIEND_MODE, MY_INFO } from '@/test/msw/samples';
import { renderWithProviders } from '@/test/render';
import { AgreementSettings } from './AgreementSettings';
import { PasswordChangeForm } from './PasswordChangeForm';
import { ServiceModeForm } from './ServiceModeForm';
import { WithdrawForm } from './WithdrawForm';

const PASSWORD = '/api/auth/v1/members/me/password';
const WITHDRAW = '/api/auth/v1/members/me/withdraw';

describe('PasswordChangeForm', () => {
  async function submit(newPassword = 'Newpass1!') {
    const onChanged = jest.fn();
    const { user } = await renderWithProviders(<PasswordChangeForm onChanged={onChanged} />);
    await user.type(screen.getByLabelText('지금 비밀번호'), 'Oldpass1!');
    await user.type(screen.getByLabelText('새 비밀번호'), newPassword);
    await user.type(screen.getByLabelText('새 비밀번호 확인'), newPassword);
    await user.press(screen.getByRole('button', { name: '변경하기' }));
    return onChanged;
  }

  it('성공하면 새 토큰으로 바꿔 이 기기의 로그인을 이어 간다', async () => {
    tokenStore.setTokens(tokenInfo('old'));
    reply('put', PASSWORD, { tokenInfo: tokenInfo('new') });
    const onChanged = await submit();
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(tokenStore.getAccessToken()).toBe('access-new');
    expect(tokenStore.getRefreshToken()).toBe('refresh-new');
  });

  it.each([
    ['AUTH-400-06', '지금 비밀번호가 올바르지 않습니다.'],
    ['AUTH-400-07', '지금과 같은 비밀번호입니다.'],
    ['AUTH-423-01', '계정이 잠겼습니다.'],
  ])('%s 는 입력칸 아래에 서버 문구로 보여 준다', async (code, message) => {
    replyError('put', PASSWORD, 400, { code, message });
    const onChanged = await submit();
    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(onChanged).not.toHaveBeenCalled();
  });
});

describe('WithdrawForm', () => {
  beforeEach(() =>
    useAuthStore.setState({
      status: 'authenticated',
      user: { email: 'user@nova.com', name: '홍길동', gender: 'M' },
    }),
  );

  async function submit() {
    const { user } = await renderWithProviders(<WithdrawForm />);
    await user.type(screen.getByLabelText('비밀번호 확인'), 'Oldpass1!');
    await user.press(screen.getByRole('button', { name: '탈퇴하기' }));
    await screen.findByText('정말 탈퇴할까요?');
    return user;
  }

  it('확인 창에서 취소하면 보내지 않는다', async () => {
    const sent = reply('post', WITHDRAW, null);
    const user = await submit();
    await user.press(screen.getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);
    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('확인하면 탈퇴하고 이 기기의 로그인 정보를 지운다', async () => {
    tokenStore.setTokens(tokenInfo('old'));
    const sent = reply('post', WITHDRAW, null);
    const user = await submit();
    await user.press(screen.getAllByRole('button', { name: '탈퇴하기' }).at(-1)!);
    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'));
    expect(sent[0]?.body).toMatchObject({ password: 'Oldpass1!' });
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});

describe('AgreementSettings', () => {
  it('하나를 켜도 다른 동의 값은 그대로 보낸다', async () => {
    const agreements = { ...MY_INFO.account.agreements, isMarketingAgreed: 'Y' as const };
    const sent = reply('put', '/api/auth/v1/members/me/agreements', agreements);
    await renderWithProviders(<AgreementSettings agreements={agreements} />);
    await fireEvent(screen.getByLabelText('위치기반 서비스'), 'valueChange', true);
    await waitFor(() =>
      expect(sent[0]?.body).toEqual({ isLocationAgreed: 'Y', isMarketingAgreed: 'Y' }),
    );
  });
});

describe('ServiceModeForm', () => {
  it('다른 서비스를 고르면 저장하고, 지금 서비스를 누르면 보내지 않는다', async () => {
    const sent = reply('put', '/api/auth/v1/members/me/service-mode', {
      ...FRIEND_MODE,
      serviceMode: 'MATCH',
    });
    const { user } = await renderWithProviders(<ServiceModeForm info={FRIEND_MODE} />);
    await user.press(screen.getByRole('radio', { name: '소개팅' }));
    await user.press(screen.getByRole('radio', { name: '맞선' }));
    expect(await screen.findByText('이용 서비스를 바꿨습니다.')).toBeOnTheScreen();
    expect(sent.map(({ body }) => body)).toEqual([{ serviceMode: 'MATCH' }]);
  });
});
