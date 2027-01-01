import dayjs from 'dayjs';
import { MAX_FILE_BYTES, type PickedFile } from '@/shared/files';
import {
  findStepIndex,
  SIGNUP_DEFAULT_VALUES,
  SIGNUP_STEPS,
  signupSchema,
  toProfileCreateRequest,
  toSignupField,
  toSignupRequest,
  type SignupFormValues,
} from './schema';

const PHOTO: PickedFile = { uri: 'file:///me.jpg', name: 'me.jpg', type: 'image/jpeg', size: 3 };

/** 규칙을 모두 통과하는 폼 값 */
const VALID_VALUES: SignupFormValues = {
  ...SIGNUP_DEFAULT_VALUES,
  email: 'new@nova.com',
  emailVerificationToken: 'email-token',
  password: 'Nova1234!',
  passwordConfirm: 'Nova1234!',
  name: '홍길동',
  phoneNumber: '010-1234-5678',
  ci: 'dev-ci-1',
  city: '서울',
  district: '강남구',
  birthDate: '1990-01-01',
  gender: 'M',
  photos: [PHOTO, PHOTO, PHOTO],
  nickname: '길동이',
  hobbies: ['TRAVEL', 'MOVIE'],
  isTermsAgreed: true,
  isPrivacyAgreed: true,
  isLocationAgreed: true,
};

/** 규칙 검사 후 오류가 난 칸과 문구 */
function issuesOf(values: Partial<SignupFormValues>) {
  const result = signupSchema.safeParse({ ...VALID_VALUES, ...values });
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message]));
}

describe('signupSchema', () => {
  it('올바른 값은 통과한다', () => {
    expect(signupSchema.safeParse(VALID_VALUES).success).toBe(true);
  });

  it('비밀번호가 서로 다르면 확인 칸에 오류', () => {
    expect(issuesOf({ passwordConfirm: 'Nova1234@' })).toEqual({
      passwordConfirm: 'auth:signup.validation.passwordMismatch',
    });
  });

  it('다른 칸에 오류가 있어도 비밀번호 불일치를 함께 알려 준다', () => {
    expect(issuesOf({ email: 'not-email', passwordConfirm: 'other' })).toEqual({
      email: 'validation.email',
      passwordConfirm: 'auth:signup.validation.passwordMismatch',
    });
  });

  it('비밀번호는 nova-api 규칙을 따른다 (대문자 필수)', () => {
    expect(issuesOf({ password: 'nova1234!', passwordConfirm: 'nova1234!' })).toEqual({
      password: 'validation.password',
    });
  });

  it('이메일 인증을 하지 않으면(확인증 없음) 오류', () => {
    expect(issuesOf({ emailVerificationToken: '' })).toEqual({
      emailVerificationToken: 'auth:signup.validation.emailVerification',
    });
  });

  it('본인인증을 하지 않으면 오류', () => {
    expect(issuesOf({ ci: '' })).toEqual({ ci: 'auth:signup.validation.identity' });
  });

  it('시/도는 목록에 없는 값이면 고르지 않은 것으로 본다', () => {
    expect(issuesOf({ city: '서울특별시' })).toEqual({ city: 'validation.select' });
  });

  it.each(['', 'O'])('성별 %j 로는 가입할 수 없다 (남성·여성만)', (gender) => {
    expect(issuesOf({ gender })).toEqual({ gender: 'validation.select' });
  });

  it.each([
    ['모자라면', [PHOTO, PHOTO], 'signup.validation.photos'],
    ['5장을 넘으면', Array.from({ length: 6 }, () => PHOTO), 'signup.validation.photos'],
    ['형식이 다르면', [PHOTO, PHOTO, { ...PHOTO, type: 'image/gif' }], 'photo.error.type'],
    ['10MB 를 넘으면', [PHOTO, PHOTO, { ...PHOTO, size: MAX_FILE_BYTES + 1 }], 'photo.error.size'],
  ])('사진이 %s 오류', (_, photos, message) => {
    expect(issuesOf({ photos })).toEqual({ photos: `auth:${message}` });
  });

  it('생년월일은 오늘 이전이어야 한다', () => {
    const today = dayjs().format('YYYY-MM-DD');
    expect(issuesOf({ birthDate: today })).toEqual({
      birthDate: 'auth:signup.validation.birthDate',
    });
    expect(issuesOf({ birthDate: '1990-02-30' })).toEqual({
      birthDate: 'auth:signup.validation.birthDate',
    });
  });

  it('필수 약관을 체크하지 않으면 오류, 위치기반·마케팅은 선택', () => {
    expect(
      issuesOf({ isPrivacyAgreed: false, isLocationAgreed: false, isMarketingAgreed: false }),
    ).toEqual({
      isPrivacyAgreed: 'auth:signup.validation.agreement',
    });
  });

  it.each([
    ['가', 'auth:signup.validation.nickname'],
    ['열한글자닉네임입니다요', 'auth:signup.validation.nickname'],
    ['nick name', 'auth:signup.validation.nickname'],
  ])('닉네임 %j 는 오류', (nickname, message) => {
    expect(issuesOf({ nickname })).toEqual({ nickname: message });
  });

  it('닉네임은 2~10자 한글·영문·숫자면 통과', () => {
    expect(issuesOf({ nickname: 'Nova2' })).toEqual({});
  });

  it('관심사는 선택이고 5개까지', () => {
    expect(issuesOf({ hobbies: [] })).toEqual({});
    expect(issuesOf({ hobbies: ['A', 'B', 'C', 'D', 'E'] })).toEqual({});
    expect(issuesOf({ hobbies: ['A', 'B', 'C', 'D', 'E', 'F'] })).toEqual({
      hobbies: 'auth:signup.validation.hobbies',
    });
  });
});

describe('SIGNUP_STEPS', () => {
  it('세 단계의 칸을 합치면 폼의 모든 칸과 같다 (빠뜨린 칸이 없다)', () => {
    expect(SIGNUP_STEPS).toHaveLength(3);
    const stepFields = SIGNUP_STEPS.flatMap((step) => step.fields).toSorted();
    expect(stepFields).toEqual(Object.keys(SIGNUP_DEFAULT_VALUES).toSorted());
  });

  it.each([
    ['email', 0],
    ['photos', 1],
    ['birthDate', 1],
    ['city', 1],
    ['hobbies[0]', 1],
    ['isTermsAgreed', 2],
    ['unknown', -1],
  ])('findStepIndex(%s) → %i', (field, expected) => {
    expect(findStepIndex(field)).toBe(expected);
  });

  it('서버의 passwordMatch 오류는 비밀번호 확인 칸으로 바꾼다', () => {
    expect(toSignupField('passwordMatch')).toBe('passwordConfirm');
    expect(toSignupField('email')).toBe('email');
  });

  it('서버의 목록 항목 경로(introductions[0].title)는 폼 경로로 바꾼다', () => {
    expect(toSignupField('introductions[0].title')).toBe('introductions.0.title');
  });
});

describe('toSignupRequest', () => {
  it('폼 값을 nova-api 요청 형식으로 바꾼다', () => {
    expect(toSignupRequest(VALID_VALUES)).toEqual({
      email: 'new@nova.com',
      password: 'Nova1234!',
      passwordConfirm: 'Nova1234!',
      name: '홍길동',
      phoneNumber: '01012345678',
      ci: 'dev-ci-1',
      emailVerificationToken: 'email-token',
      city: '서울',
      district: '강남구',
      birthDate: '1990-01-01',
      gender: 'M',
      isTermsAgreed: 'Y',
      isPrivacyAgreed: 'Y',
      isLocationAgreed: 'Y',
      isMarketingAgreed: 'N',
    });
  });
});

describe('toProfileCreateRequest', () => {
  it('닉네임·사진·관심사만 보내고 같은 관심사는 한 번만 보낸다', () => {
    const hobbies = ['TRAVEL', 'TRAVEL', 'MOVIE'];
    expect(toProfileCreateRequest({ ...VALID_VALUES, hobbies })).toEqual({
      nickname: '길동이',
      photos: [PHOTO, PHOTO, PHOTO],
      hobbies: ['TRAVEL', 'MOVIE'],
    });
  });
});
