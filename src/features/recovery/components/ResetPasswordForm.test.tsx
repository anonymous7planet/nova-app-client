import { screen, waitFor } from '@testing-library/react-native';
import { reply, replyError } from '@/test/msw/reply';
import { renderWithProviders } from '@/test/render';
import { ResetCodeRequestForm } from './ResetCodeRequestForm';
import { ResetPasswordForm } from './ResetPasswordForm';

const RESET = '/api/auth/v1/password/reset';

describe('비밀번호 찾기', () => {
  it('인증번호를 받으면 다음 단계로 이메일을 넘긴다', async () => {
    const sent = reply('post', `${RESET}/code`, null);
    const onSent = jest.fn();
    const { user } = await renderWithProviders(<ResetCodeRequestForm onSent={onSent} />);
    await user.type(screen.getByLabelText('이메일'), 'user@nova.com');
    await user.press(screen.getByRole('button', { name: '인증번호 받기' }));
    await waitFor(() => expect(onSent).toHaveBeenCalledWith('user@nova.com'));
    expect(sent[0]?.body).toEqual({ email: 'user@nova.com' });
  });

  async function submit() {
    const onDone = jest.fn();
    const { user } = await renderWithProviders(
      <ResetPasswordForm email="user@nova.com" onDone={onDone} onChangeEmail={jest.fn()} />,
    );
    await user.type(screen.getByLabelText('인증번호'), '123456');
    await user.type(screen.getByLabelText('새 비밀번호'), 'Newpass1!');
    await user.type(screen.getByLabelText('새 비밀번호 확인'), 'Newpass1!');
    await user.press(screen.getByRole('button', { name: '비밀번호 바꾸기' }));
    return onDone;
  }

  it('인증번호와 새 비밀번호를 보낸다', async () => {
    const sent = reply('post', RESET, null);
    const onDone = await submit();
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(sent[0]?.body).toEqual({
      email: 'user@nova.com',
      code: '123456',
      newPassword: 'Newpass1!',
      newPasswordConfirm: 'Newpass1!',
    });
  });

  it('인증번호가 만료되면 다시 받으라고 알려 준다', async () => {
    replyError('post', RESET, 400, { code: 'AUTH-400-05', message: '만료된 인증번호입니다.' });
    const onDone = await submit();
    expect(await screen.findByText('만료된 인증번호입니다.')).toBeOnTheScreen();
    expect(
      screen.getByText('인증번호 유효 시간이 지났습니다. 다시 받아 주세요.'),
    ).toBeOnTheScreen();
    expect(onDone).not.toHaveBeenCalled();
  });
});
