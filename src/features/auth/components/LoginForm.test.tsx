import { screen, waitFor } from '@testing-library/react-native';
import { http as mock, HttpResponse } from 'msw';
import { tokenStore } from '@/shared/auth/tokenStore';
import { API } from '@/test/msw/handlers';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { useAuthStore } from '../model/authStore';
import { savedEmail } from '../model/savedEmail';
import { LoginForm } from './LoginForm';

const emailInput = () => screen.getByLabelText('이메일');
const passwordInput = () => screen.getByLabelText('비밀번호');
const loginButton = () => screen.getByRole('button', { name: '로그인' });
const rememberEmail = () => screen.getByRole('checkbox', { name: '이메일 저장' });

async function renderAndFill(password = 'password1!') {
  const { user } = await renderWithProviders(<LoginForm />);
  await user.type(emailInput(), 'user@nova.com');
  await user.type(passwordInput(), password);
  return user;
}

describe('LoginForm', () => {
  beforeEach(() => useAuthStore.setState({ user: null, status: 'unauthenticated' }));

  it('비어 있으면 입력칸마다 안내하고 서버에 보내지 않는다', async () => {
    const { user } = await renderWithProviders(<LoginForm />);
    await user.press(loginButton());
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(2);
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('로그인에 성공하면 토큰과 사용자 정보를 저장한다', async () => {
    const user = await renderAndFill();
    await user.press(loginButton());
    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'));
    expect(useAuthStore.getState().user).toEqual({
      email: 'user@nova.com',
      name: '홍길동',
      gender: 'M',
    });
    expect(tokenStore.getAccessToken()).toBe('access-1');
  });

  it.each([
    ['AUTH-400-03', 400, '아이디 또는 비밀번호가 올바르지 않습니다.'],
    ['AUTH-410-01', 410, '이미 탈퇴한 회원입니다.'],
    ['AUTH-423-01', 423, '로그인 시도 횟수를 초과하여 계정이 잠겼습니다.'],
  ])('%s 는 폼 안에 서버 문구로 보여 준다', async (code, status, message) => {
    server.use(
      mock.post(API('/api/auth/v1/login'), () =>
        HttpResponse.json(fail({ code, message }), { status }),
      ),
    );
    const user = await renderAndFill();
    await user.press(loginButton());
    expect(await screen.findByText(message)).toBeOnTheScreen();
  });

  it('서버 입력 오류는 해당 입력칸 아래에 보여 준다', async () => {
    server.use(
      mock.post(API('/api/auth/v1/login'), () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            violations: [{ field: 'email', message: '서버가 거절한 이메일' }],
          }),
          { status: 400 },
        ),
      ),
    );
    const user = await renderAndFill();
    await user.press(loginButton());
    expect(await screen.findByText('서버가 거절한 이메일')).toBeOnTheScreen();
  });

  it('연결이 끊기면 토스트로 안내한다', async () => {
    server.use(mock.post(API('/api/auth/v1/login'), () => HttpResponse.error()));
    const user = await renderAndFill();
    await user.press(loginButton());
    expect(await screen.findByText('네트워크 연결을 확인해 주세요.')).toBeOnTheScreen();
  });

  it('비밀번호 보기 버튼을 누르면 글자로 보이고, 다시 누르면 숨긴다', async () => {
    const { user } = await renderWithProviders(<LoginForm />);
    const toggle = screen.getByRole('switch', { name: '비밀번호 보기' });
    expect(passwordInput()).toHaveProp('secureTextEntry', true);
    await user.press(toggle);
    expect(passwordInput()).toHaveProp('secureTextEntry', false);
    await user.press(toggle);
    expect(passwordInput()).toHaveProp('secureTextEntry', true);
  });

  it('이메일 저장을 체크하고 로그인하면 이메일을 기억하고, 서버에는 보내지 않는다', async () => {
    let sent: unknown;
    server.use(
      mock.post(API('/api/auth/v1/login'), async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(
          ok({ email: 'user@nova.com', name: '홍길동', gender: 'M', tokenInfo: tokenInfo() }),
        );
      }),
    );
    const user = await renderAndFill();
    await user.press(rememberEmail());
    await user.press(loginButton());
    await waitFor(() => expect(savedEmail.get()).toBe('user@nova.com'));
    expect(sent).toEqual({ body: { email: 'user@nova.com', password: 'password1!' } });
  });

  it('저장된 이메일을 미리 채우고, 체크를 풀고 로그인하면 지운다', async () => {
    savedEmail.save('saved@nova.com');
    const { user } = await renderWithProviders(<LoginForm />);
    expect(emailInput()).toHaveDisplayValue('saved@nova.com');
    expect(rememberEmail()).toBeChecked();

    await user.press(rememberEmail());
    await user.type(passwordInput(), 'password1!');
    await user.press(loginButton());
    await waitFor(() => expect(savedEmail.get()).toBeNull());
  });
});
