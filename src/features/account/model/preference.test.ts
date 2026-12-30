import { COMPLETE_PREFERENCE, EMPTY_PREFERENCE } from '@/test/msw/samples';
import {
  countPreference,
  preferenceFieldsOf,
  preferenceGroupsOf,
  preferenceSchema,
  toPreference,
  toPreferenceForm,
  toPreferencePatch,
  type PreferenceGroup,
} from './preference';

const empty = toPreferenceForm({});
const errorPaths = (group: PreferenceGroup, change: object) =>
  preferenceSchema(group, 'DATE')
    .safeParse({ ...toPreferenceForm(COMPLETE_PREFERENCE, 'DATE'), ...change })
    .error?.issues.map(({ path }) => path.join('.')) ?? [];

describe('이상형', () => {
  it('서버 값 → 폼 → 서버 값이 같다', () => {
    expect(toPreference(toPreferenceForm(COMPLETE_PREFERENCE, 'DATE'))).toEqual(
      COMPLETE_PREFERENCE,
    );
    expect(toPreference(empty)).toEqual(EMPTY_PREFERENCE);
  });

  it.each([
    ['basic', {}, []],
    ['basic', { minAge: '' }, ['minAge']],
    ['basic', { cities: [] }, ['cities']],
    ['basic', { cities: ['a', 'b', 'c', 'd'] }, ['cities']],
    ['basic', { minAge: '30', maxAge: '29' }, ['maxAge']],
    ['basic', { minHeight: '180', maxHeight: '170' }, ['maxHeight']],
    ['hobby', { hobbies: [] }, ['hobbies']],
    ['career', { jobCategories: '' }, ['jobCategories']],
    ['lifestyle', { smoker: '' }, ['smoker']],
    // 다른 묶음의 빈 칸은 보지 않는다
    ['hobby', { smoker: '' }, []],
  ] as const)('%s %j → 오류 칸 %j', (group, change, expected) => {
    expect(errorPaths(group, change)).toEqual(expected);
  });

  it.each([
    ['DATE', 19, 30],
    ['MATCH', 24, 49],
  ] as const)('%s 는 %i~%i세 밖의 나이를 고르지 않은 것으로 본다', (service, min, max) => {
    const inside = toPreferenceForm({ minAge: min, maxAge: max }, service);
    expect([inside.minAge, inside.maxAge]).toEqual([String(min), String(max)]);
    const outside = toPreferenceForm({ minAge: min - 1, maxAge: max + 1 }, service);
    expect([outside.minAge, outside.maxAge]).toEqual(['', '']);
  });

  it.each([135, 172, 205])('키 %icm 는 고를 수 없는 값이다', (height) => {
    expect(toPreferenceForm({ minHeight: height }, 'DATE').minHeight).toBe('');
  });

  it('직업군을 여러 개 골라 두었으면 비워서 하나를 다시 고르게 한다', () => {
    const values = toPreferenceForm(
      { ...COMPLETE_PREFERENCE, jobCategories: ['OFFICE', 'IT'] },
      'DATE',
    );
    expect(values.jobCategories).toBe('');
    expect(values.educationLevels).toBe('UNIVERSITY');
  });
});

describe('countPreference', () => {
  it('다 정했으면 나이와 키를 하나씩 센다', () => {
    expect(countPreference(COMPLETE_PREFERENCE, 'DATE')).toBe(12);
  });

  it.each([{}, { smoker: null }, { hobbies: [] }, { maxAge: 40 }])(
    '정하지 않은 묶음이 있으면 0 (%j)',
    (change) => {
      const preference =
        Object.keys(change).length > 0 ? { ...COMPLETE_PREFERENCE, ...change } : change;
      expect(countPreference(preference, 'DATE')).toBe(0);
    },
  );
});

describe('서비스별 조건', () => {
  it('연 소득과 결혼·가족은 소개팅에서 숨기고, 학력과 종교는 보여 준다', () => {
    expect(preferenceGroupsOf('DATE')).not.toContain('family');
    expect(preferenceFieldsOf('career', 'DATE')).toEqual(['jobCategories', 'educationLevels']);
    expect(preferenceFieldsOf('lifestyle', 'DATE')).toContain('religions');
    expect(preferenceGroupsOf('MATCH')).toContain('family');
  });

  it('숨긴 연 소득 조건은 지우지 않고 그대로 보낸다', () => {
    const saved = { ...COMPLETE_PREFERENCE, incomeRanges: ['PRIVATE'] };
    const values = toPreferenceForm(saved, 'DATE');
    expect(toPreferencePatch('career', values, saved, 'DATE')).toEqual({
      career: {
        jobCategories: ['OFFICE'],
        incomeRanges: ['PRIVATE'],
        educationLevels: ['UNIVERSITY'],
      },
    });
  });
});
