import { countMissing, requiredFieldsOf, splitGroups } from './datingItems';

describe('소개팅·맞선 필수 항목', () => {
  it('서비스에 필요 없는 묶음은 아래로 내린다', () => {
    expect(splitGroups(null).needed).toEqual(['basic', 'hobby']);
    expect(splitGroups('DATE').others).toEqual(['income', 'family']);
    expect(splitGroups('MATCH').others).toEqual([]);
  });

  it('맞선에만 필요한 칸은 소개팅에서 비울 수 있다', () => {
    expect(requiredFieldsOf('DATE').has('jobDetail')).toBe(true);
    expect(requiredFieldsOf('DATE').has('educationLevel')).toBe(true);
    expect(requiredFieldsOf('DATE').has('religion')).toBe(true);
    expect(requiredFieldsOf('DATE').has('incomeRange')).toBe(false);
    expect(requiredFieldsOf('MATCH').has('incomeRange')).toBe(true);
    expect([...requiredFieldsOf(null)]).toEqual(['nickname', 'city', 'district', 'height']);
  });

  it('묶음마다 남은 수를 세고, 프로필에 없는 항목은 뺀다', () => {
    const missing = ['PHOTO', 'PREFERENCE', 'JOB', 'INCOME', 'MBTI', 'NEW_ITEM'];
    expect(countMissing(missing)).toBe(3);
    expect(countMissing(missing, 'job')).toBe(2);
    expect(countMissing(missing, 'family')).toBe(0);
  });
});
