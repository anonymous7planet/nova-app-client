import { screen, waitFor, within } from '@testing-library/react-native';
import { pickImages } from '@/shared/files';
import { tokenInfo } from '@/test/msw/fixtures';
import { reply, replyError } from '@/test/msw/reply';
import { renderWithProviders } from '@/test/render';
import { SignupForm } from './SignupForm';

jest.mock('@/shared/files', () => ({
  ...jest.requireActual<object>('@/shared/files'),
  pickImages: jest.fn(),
}));

const PHOTO = {
  uri: 'file:///me.jpg',
  name: 'me.jpg',
  type: 'image/jpeg',
  size: 3,
  file: new File(['abc'], 'me.jpg', { type: 'image/jpeg' }),
};
const PHOTOS = [1, 2, 3].map((number) => ({ ...PHOTO, uri: `file:///me${number}.jpg` }));
const SIGNUP = '/api/auth/v1/signup';
const PROFILE = '/api/member/v1/members/me/profile';
const SIGNED_UP = { email: 'new@nova.com', name: '홍길동', gender: 'M', tokenInfo: tokenInfo() };

async function openForm() {
  const onSignedUp = jest.fn();
  const { user } = await renderWithProviders(<SignupForm onSignedUp={onSignedUp} />);
  const type = async (label: string, text: string) =>
    user.type(await screen.findByLabelText(label), text);
  const press = (name: string) => user.press(screen.getByRole('button', { name }));
  const select = async (label: string, option: string) => {
    await press(label);
    await user.press(await screen.findByRole('radio', { name: option }));
  };
  const chip = async (group: string, option: string) =>
    user.press(within(screen.getByLabelText(group)).getByRole('radio', { name: option }));
  return { user, onSignedUp, type, press, select, chip };
}
type Form = Awaited<ReturnType<typeof openForm>>;

const steps = {
  async account({ type, press }: Form) {
    reply('post', '/api/auth/v1/signup/email/code', null);
    reply('post', '/api/auth/v1/signup/email/verify', { emailVerificationToken: 'verified' });
    await type('이메일', 'new@nova.com');
    await press('인증번호 받기');
    await type('인증번호', '123456');
    await press('확인');
    await screen.findByText(/이메일 인증 완료/);
    await type('비밀번호', 'Password1!');
    await type('비밀번호 확인', 'Password1!');
    await type('이름', '홍길동');
    await type('휴대폰 번호', '01012345678');
    await press('본인인증 하기');
    await screen.findByText(/본인인증 완료/);
    await press('다음');
    await screen.findByText('2 / 3 단계');
  },
  async profile({ user, type, press, select, chip }: Form) {
    jest.mocked(pickImages).mockResolvedValue(PHOTOS);
    await press('사진 추가');
    await screen.findByLabelText('사진 3 미리보기');
    await type('닉네임', '길동이');
    await type('생년월일', '19950321');
    await chip('성별', '남성');
    await select('시/도', '서울특별시');
    await select('구/군', '마포구');
    await user.press(await screen.findByRole('checkbox', { name: '여행' }));
    await press('다음');
    await screen.findByText('3 / 3 단계');
  },
  async agreement({ user, press }: Form) {
    await user.press(screen.getByRole('checkbox', { name: '전체 동의' }));
    await press('가입하기');
  },
};
const fillAll = async (form: Form) => {
  for (const step of Object.values(steps)) await step(form);
};

describe('SignupForm', () => {
  it('빈 칸이 있으면 다음 단계로 가지 않는다', async () => {
    const { press } = await openForm();
    await press('다음');
    expect((await screen.findAllByText('필수 입력 항목입니다.')).length).toBeGreaterThan(0);
    expect(screen.getByText('이메일 인증을 해 주세요.')).toBeOnTheScreen();
    expect(screen.getByText('1 / 3 단계')).toBeOnTheScreen();
  });

  it('세 단계를 채우면 계정을 만들고 프로필을 저장한다', async () => {
    const sent = reply('post', SIGNUP, SIGNED_UP);
    const saved = reply('post', PROFILE, null);
    const form = await openForm();
    await fillAll(form);
    await waitFor(() => expect(form.onSignedUp).toHaveBeenCalledWith(SIGNED_UP));
    expect(sent[0]?.body).toMatchObject({
      emailVerificationToken: 'verified',
      birthDate: '1995-03-21',
      gender: 'M',
      city: '서울',
      isMarketingAgreed: 'Y',
    });
    expect(sent[0]?.body).not.toHaveProperty('nickname');
    const profile = saved[0]?.body as FormData;
    expect(profile.get('nickname')).toBe('길동이');
    expect(profile.getAll('hobbies')).toEqual(['TRAVEL']);
    expect(profile.getAll('photos')).toHaveLength(3);
    expect(profile.has('birthDate')).toBe(false);
  });

  it('사진이 3장보다 적으면 약관 단계로 가지 않고, 성별은 남성·여성만 고른다', async () => {
    const form = await openForm();
    await steps.account(form);
    expect(screen.queryByRole('radio', { name: '기타' })).toBeNull();
    await form.press('다음');
    expect(await screen.findByText('사진을 3~5장 골라 주세요.')).toBeOnTheScreen();
    expect(screen.getByText('2 / 3 단계')).toBeOnTheScreen();
    // 고르면 "다음" 을 누르지 않아도 오류가 사라진다
    jest.mocked(pickImages).mockResolvedValue(PHOTOS);
    await form.press('사진 추가');
    await waitFor(() => expect(screen.queryByText('사진을 3~5장 골라 주세요.')).toBeNull());
  });

  it('프로필만 저장하지 못하면 입력한 값과 오류를 넘긴다', async () => {
    const sent = reply('post', SIGNUP, SIGNED_UP);
    replyError('post', PROFILE, 409, { code: 'MEMBER-409-01', message: '이미 사용 중인 닉네임' });
    const form = await openForm();
    await fillAll(form);
    await waitFor(() =>
      expect(form.onSignedUp).toHaveBeenCalledWith(SIGNED_UP, {
        values: expect.objectContaining({ nickname: '길동이' }),
        error: expect.objectContaining({ code: 'MEMBER-409-01' }),
      }),
    );
    expect(sent).toHaveLength(1);
  });

  it('이미 저장된 프로필이라고 하면 가입을 마친다', async () => {
    reply('post', SIGNUP, SIGNED_UP);
    replyError('post', PROFILE, 409, { code: 'MEMBER-409-18' });
    const form = await openForm();
    await fillAll(form);
    await waitFor(() => expect(form.onSignedUp).toHaveBeenCalledWith(SIGNED_UP));
  });

  it.each([
    ['AUTH-403-09', '만 19세부터 가입할 수 있습니다.', '2 / 3 단계'],
    ['AUTH-409-02', '이미 가입한 휴대폰 번호입니다.', '1 / 3 단계'],
  ])('%s 면 그 칸이 있는 단계로 돌아가 서버 문구를 보여 준다', async (code, message, step) => {
    replyError('post', SIGNUP, 409, { code, message });
    const form = await openForm();
    await fillAll(form);
    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(screen.getByText(step)).toBeOnTheScreen();
    expect(form.onSignedUp).not.toHaveBeenCalled();
  });

  it('이메일을 바꾸면 인증을 다시 해야 한다', async () => {
    reply('post', '/api/auth/v1/signup/email/code', null);
    reply('post', '/api/auth/v1/signup/email/verify', { emailVerificationToken: 'verified' });
    const { type, press } = await openForm();
    await type('이메일', 'new@nova.com');
    await press('인증번호 받기');
    await type('인증번호', '123456');
    await press('확인');
    await screen.findByText(/이메일 인증 완료/);
    await type('이메일', 'x');
    expect(await screen.findByRole('button', { name: '인증번호 받기' })).toBeOnTheScreen();
  });

  it('재가입 대기 기간이면 다시 가입할 수 있는 일시를 이메일 칸에 알려 준다', async () => {
    const message = '탈퇴한 계정의 정보는 2027-07-02 09:00부터 다시 가입할 수 있습니다.';
    replyError('post', '/api/auth/v1/signup/email/code', 403, { code: 'AUTH-403-10', message });
    const { type, press } = await openForm();
    await type('이메일', 'new@nova.com');
    await press('인증번호 받기');
    expect(await screen.findByText(message)).toBeOnTheScreen();
  });

  it('인증번호가 틀리면 인증번호 칸 아래에 알려 준다', async () => {
    reply('post', '/api/auth/v1/signup/email/code', null);
    replyError('post', '/api/auth/v1/signup/email/verify', 400, {
      code: 'AUTH-400-04',
      message: '인증번호가 올바르지 않습니다.',
    });
    const { type, press } = await openForm();
    await type('이메일', 'new@nova.com');
    await press('인증번호 받기');
    await type('인증번호', '000000');
    await press('확인');
    expect(await screen.findByText('인증번호가 올바르지 않습니다.')).toBeOnTheScreen();
  });
});
