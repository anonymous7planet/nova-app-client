import { KoreaCityCode } from './codes';
import { districtsOf, isDistrictOf } from './districts';
import { profileGroupSchema } from './profileGroups';

it('모든 시/도에 구/군 목록이 있고 겹치지 않는다', () => {
  for (const { value } of KoreaCityCode.options((key) => key)) {
    const districts = districtsOf(value);
    expect(districts.length).toBeGreaterThan(0);
    expect(new Set(districts).size).toBe(districts.length);
  }
});

it('다른 시/도의 구/군이나 직접 입력한 값은 거른다', () => {
  expect(isDistrictOf({ city: '서울특별시', district: '강남구' })).toBe(true);
  expect(isDistrictOf({ city: '부산광역시', district: '강남구' })).toBe(false);
  expect(isDistrictOf({ city: '서울특별시', district: '강남' })).toBe(false);
});

it('기본 정보를 저장할 때도 확인한다', () => {
  const schema = profileGroupSchema('basic', new Set(['nickname', 'city', 'district']));
  const result = schema.safeParse({ nickname: '길동이', city: '서울특별시', district: '강남' });
  expect(result.error?.issues[0]?.path).toEqual(['district']);
});
