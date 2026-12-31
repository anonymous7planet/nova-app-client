import { KoreaCityCode } from './codes';

// 서버 주소 값과 같아야 한다 (지역 목록 `/codes/regions`)
describe('회원가입 코드 값 (nova-api 와 같음)', () => {
  it('시/도 16개, 값은 서버 지역 목록의 이름', () => {
    expect(KoreaCityCode.codes).toHaveLength(16);
    expect(KoreaCityCode.SEOUL.code).toBe('서울');
  });
});
