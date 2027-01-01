import { ALWAYS_REQUIRED, profileGroupSchema, toProfilePatch } from './profileGroups';
import { profileShape, toProfileField, type ProfileFormValues } from './schema';

const values: ProfileFormValues = {
  // 모두 빈 글자인 폼
  ...(Object.fromEntries(
    Object.keys(profileShape).map((name) => [name, '']),
  ) as unknown as ProfileFormValues),
  hobbies: [],
  introductions: [],
  specialties: [],
  schoolPublic: false,
  companyPublic: false,
  height: '175.5',
  jobCategory: 'OFFICE',
  smokingAmount: '10',
};
const required = new Set<string>(ALWAYS_REQUIRED);
const errorsOf = (...args: Parameters<typeof profileGroupSchema>) =>
  profileGroupSchema(...args)
    .safeParse(values)
    .error?.issues.map(({ path }) => path.join('.')) ?? [];

describe('프로필 묶음', () => {
  it('묶음의 칸을 모두 담고, 비운 칸은 null 로 보낸다', () => {
    expect(toProfilePatch('job', values)).toEqual({
      job: {
        jobCategory: 'OFFICE',
        jobDetail: null,
        companyName: null,
        companyPublic: 'N',
        incomeRange: null,
      },
    });
    expect(toProfilePatch('appearance', values)).toEqual({
      appearance: { height: 175.5, bodyType: null, mbti: null, bloodType: null },
    });
    // 흡연 여부를 고르지 않았으면 남아 있는 상세 값도 보내지 않는다
    expect(toProfilePatch('lifestyle', values).lifestyle).toMatchObject({
      isSmoker: null,
      smokingAmount: null,
    });
    expect(toProfilePatch('introduction', values)).toEqual({
      introduction: { introductions: [] },
    });
  });

  it('이 묶음의 칸만 검사하고, 필수가 아니면 비울 수 있다', () => {
    expect(errorsOf('basic', required)).toEqual(expect.arrayContaining(['nickname', 'city']));
    expect(errorsOf('job', required)).toEqual([]);
    expect(errorsOf('hobby', required)).toEqual([]);
    expect(errorsOf('job', new Set(['jobDetail', 'incomeRange']))).toEqual([
      'jobDetail',
      'incomeRange',
    ]);
  });

  it('키를 비우면 null 로 보내고, 소개팅·맞선에 필요하면 비울 수 없다', () => {
    const noHeight = { ...values, height: '' };
    expect(profileGroupSchema('appearance', required).safeParse(noHeight).success).toBe(true);
    expect(toProfilePatch('appearance', noHeight).appearance).toMatchObject({ height: null });
    expect(profileGroupSchema('appearance', new Set(['height'])).safeParse(noHeight).success).toBe(
      false,
    );
  });

  it.each(['49.9', '250.1', 'abc'])('키 %s 는 범위 오류', (height) => {
    expect(
      profileGroupSchema('appearance', required).safeParse({ ...values, height }).success,
    ).toBe(false);
  });

  it('흡연량은 0 이상의 정수, 주량은 0 이상의 숫자', () => {
    const check = (amounts: Partial<ProfileFormValues>) =>
      profileGroupSchema('lifestyle', required)
        .safeParse({ ...values, ...amounts })
        .error?.issues.map(({ path }) => path[0]);
    expect(check({ smokingAmount: '1.5', drinkingAmount: '-1' })).toEqual([
      'smokingAmount',
      'drinkingAmount',
    ]);
    expect(check({ smokingAmount: '10', drinkingAmount: '0.5' })).toBeUndefined();
  });

  it('흡연·음주를 "예" 로 고르고 양을 비우면 null, "아니오" 면 남은 값을 보내지 않는다', () => {
    const lifestyle = toProfilePatch('lifestyle', {
      ...values,
      isSmoker: 'Y',
      smokingAmount: '',
      smokeType: '전자담배',
      isDrinker: 'N',
      drinkingAmount: '3',
    }).lifestyle;
    expect(lifestyle).toMatchObject({
      smokingAmount: null,
      smokeType: '전자담배',
      drinkingAmount: null,
    });
  });

  it('자기소개는 제목·내용이 필요하고 글자 수를 넘으면 오류', () => {
    const introductions = [{ title: '', content: 'a'.repeat(1001) }];
    const { error } = profileGroupSchema('introduction', required).safeParse({
      ...values,
      introductions,
    });
    expect(error?.issues.map(({ path, message }) => [path.join('.'), message])).toEqual([
      ['introductions.0.title', 'validation.required'],
      ['introductions.0.content', 'validation.tooLong'],
    ]);
  });

  it('검사한 뒤에도 다른 묶음의 값이 남는다', () => {
    expect(profileGroupSchema('job', required).parse(values)).toMatchObject({ height: '175.5' });
  });
});

it.each([
  ['basic.nickname', 'nickname'],
  ['introduction.introductions[0].title', 'introductions.0.title'],
  ['introductions[0].title', 'introductions.0.title'],
  ['height', 'height'],
])('서버 오류 칸 %s → 폼 칸 %s', (serverField, expected) => {
  expect(toProfileField(serverField)).toBe(expected);
});

it('회사명이 없으면 공개로 보내지 않는다', () => {
  const patch = toProfilePatch('job', { ...values, companyName: ' ', companyPublic: true });
  expect(patch.job).toMatchObject({ companyName: null, companyPublic: 'N' });
});
