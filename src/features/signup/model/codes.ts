/**
 * 회원가입에 쓰는 앱 고정 코드 목록
 *
 * 체형·MBTI·혈액형·학력·직업·종교 등은 서버 코드 API(`useEnumCodes`)로 받는다.
 * 여기에는 서버가 코드 API 로 주지 않는 것(시/도)만 둔다.
 *
 * - 코드 값(`code`)은 서버와 주고받는 값이라 바꾸면 안 된다.
 * - 화면 문구는 번역 키(`labelKey`)로 보여 준다 (`common.json` 의 `code.*`).
 *
 * @example
 * KoreaCityCode.options(t)   // [{ value: '서울', label: '서울특별시' }, ...]
 */
import type { Gender } from '@/features/auth';
import { defineCodes, type CodeOf } from '@/shared/utils/code';

/** 가입할 때 고를 수 있는 성별. "기타" 는 이미 가입한 회원에게만 있다 */
export const SIGNUP_GENDERS = ['M', 'F'] as const satisfies readonly Gender[];
export type SignupGender = (typeof SIGNUP_GENDERS)[number];

/**
 * 거주 시/도 16곳. 코드 값은 서버 지역 목록(`/codes/regions`)의 이름이다.
 * 화면에는 언어에 맞는 정식 이름을 보여 준다. 구/군은 서버에서 받는다 (`useRegions`).
 */
export const KoreaCityCode = defineCodes({
  SEOUL: { code: '서울', labelKey: 'code.city.SEOUL' },
  BUSAN: { code: '부산', labelKey: 'code.city.BUSAN' },
  DAEGU: { code: '대구', labelKey: 'code.city.DAEGU' },
  INCHEON: { code: '인천', labelKey: 'code.city.INCHEON' },
  DAEJEON: { code: '대전', labelKey: 'code.city.DAEJEON' },
  ULSAN: { code: '울산', labelKey: 'code.city.ULSAN' },
  SEJONG: { code: '세종', labelKey: 'code.city.SEJONG' },
  GYEONGGI: { code: '경기', labelKey: 'code.city.GYEONGGI' },
  GANGWON: { code: '강원', labelKey: 'code.city.GANGWON' },
  CHUNGBUK: { code: '충북', labelKey: 'code.city.CHUNGBUK' },
  CHUNGNAM: { code: '충남', labelKey: 'code.city.CHUNGNAM' },
  JEONBUK: { code: '전북', labelKey: 'code.city.JEONBUK' },
  JEONNAM_GWANGJU: { code: '전남광주', labelKey: 'code.city.JEONNAM_GWANGJU' },
  GYEONGBUK: { code: '경북', labelKey: 'code.city.GYEONGBUK' },
  GYEONGNAM: { code: '경남', labelKey: 'code.city.GYEONGNAM' },
  JEJU: { code: '제주', labelKey: 'code.city.JEJU' },
});
export type KoreaCity = CodeOf<typeof KoreaCityCode>;

/** 특기 (nova-api `SpecialtyCode`). 코드 API 에 없어 여기에 둔다. 이름은 `auth:specialty.*` */
export const SPECIALTY_CODES = [
  'COOKING',
  'LANGUAGE',
  'INSTRUMENT',
  'SPORTS',
  'PHOTO',
  'DRAWING',
  'SINGING',
  'DANCE',
  'WRITING',
  'IT',
] as const;
export const SPECIALTY_MAX = 3;
