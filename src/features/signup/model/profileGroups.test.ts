import { ALWAYS_REQUIRED, profileGroupSchema, toProfilePatch } from './profileGroups';
import { SIGNUP_DEFAULT_VALUES, toProfileField } from './schema';

const values = {
  ...SIGNUP_DEFAULT_VALUES,
  introductions: [],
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
      job: { jobCategory: 'OFFICE', jobDetail: null, incomeRange: null },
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
