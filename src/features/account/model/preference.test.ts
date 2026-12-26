import { EMPTY_PREFERENCE } from '@/test/msw/samples';
import {
  countPreference,
  preferenceFieldsOf,
  preferenceGroupsOf,
  preferenceSchema,
  toPreference,
  toPreferenceForm,
  toPreferencePatch,
} from './preference';

const empty = toPreferenceForm({});
const errorPaths = (change: object) =>
  preferenceSchema
    .safeParse({ ...empty, ...change })
    .error?.issues.map(({ path }) => path.join('.')) ?? [];

describe('이상형', () => {
  it('비운 폼은 모든 조건을 지우는 요청이 된다 (서버는 전체 교체)', () => {
    expect(toPreference(empty)).toEqual(EMPTY_PREFERENCE);
  });

  it('서버 값 → 폼 → 서버 값이 같다', () => {
    const saved = {
      ...EMPTY_PREFERENCE,
      minAge: 25,
      maxAge: 35,
      cities: ['서울특별시'],
      hobbies: ['TRAVEL'],
      smoker: 'N' as const,
    };
    expect(toPreference(toPreferenceForm(saved))).toEqual(saved);
  });

  it.each([
    [{ minAge: '18' }, ['minAge']],
    [{ maxAge: '100' }, ['maxAge']],
    [{ minHeight: '49' }, ['minHeight']],
    [{ minAge: '2a' }, ['minAge']],
    [{ minAge: '30', maxAge: '29' }, ['maxAge']],
    [{ minHeight: '180', maxHeight: '170' }, ['maxHeight']],
    [{ cities: ['a', 'b', 'c', 'd'] }, ['cities']],
    [{ minAge: '30', maxAge: '30' }, []],
    [{ minAge: '30' }, []],
  ])('%j → 오류 칸 %j', (change, expected) => {
    expect(errorPaths(change)).toEqual(expected);
  });
});

describe('countPreference', () => {
  it('비운 항목은 빼고, 나이와 키는 하나씩 센다', () => {
    expect(countPreference({})).toBe(0);
    expect(countPreference({ minAge: null, cities: [], smoker: null })).toBe(0);
    expect(
      countPreference({
        minAge: 26,
        maxAge: 34,
        maxHeight: 180,
        cities: ['서울특별시'],
        smoker: 'N',
      }),
    ).toBe(4);
  });
});

describe('서비스별 조건', () => {
  it('연 소득과 결혼·가족은 소개팅에서 숨기고, 학력과 종교는 보여 준다', () => {
    expect(preferenceGroupsOf('DATE')).not.toContain('family');
    expect(preferenceFieldsOf('career', 'DATE')).toEqual(['jobCategories', 'educationLevels']);
    expect(preferenceFieldsOf('lifestyle', 'DATE')).toContain('religions');
    expect(preferenceGroupsOf('MATCH')).toContain('family');
    expect(countPreference({ incomeRanges: ['PRIVATE'], hasChildren: 'N' }, 'DATE')).toBe(0);
    expect(countPreference({ incomeRanges: ['PRIVATE'], hasChildren: 'N' }, 'MATCH')).toBe(2);
  });

  it('숨긴 연 소득 조건은 지우지 않고 그대로 보낸다', () => {
    const values = toPreferenceForm({ incomeRanges: ['PRIVATE'] });
    expect(toPreferencePatch('career', values)).toEqual({
      career: { jobCategories: [], incomeRanges: ['PRIVATE'], educationLevels: [] },
    });
  });
});
