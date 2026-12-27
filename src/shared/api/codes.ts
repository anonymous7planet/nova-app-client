/**
 * nova-api `nova-core` 공통 코드 (`com.nova.anonymousplanet.core.constant`)
 *
 * 서버와 같은 코드 값을 쓴다. 기능 전용 코드는 각 기능 폴더(`features/xxx/model`)에 둔다.
 */
import { defineCodes, type CodeOf } from '@/shared/utils/code';

/**
 * 예/아니오 (`YesNoCode`). 서버는 boolean 대신 `"Y"` / `"N"` 으로 주고받는다.
 *
 * @example
 * YesNoCode.YES.code      // 'Y'
 * toYesNo(true)           // 'Y'
 * fromYesNo('N')          // false
 */
export const YesNoCode = defineCodes({
  YES: { code: 'Y', labelKey: 'code.yesNo.Y' },
  NO: { code: 'N', labelKey: 'code.yesNo.N' },
});
export type YesNo = CodeOf<typeof YesNoCode>;

/**
 * boolean 을 서버 코드(`Y`/`N`)로 바꾼다.
 *
 * @example toYesNo(true) // 'Y'
 */
export function toYesNo(value: boolean): YesNo {
  return value ? YesNoCode.YES.code : YesNoCode.NO.code;
}

/**
 * 서버 코드(`Y`/`N`)를 boolean 으로 바꾼다. `Y` 만 true 다.
 *
 * @example fromYesNo('Y') // true
 */
export function fromYesNo(value: string | null | undefined): boolean {
  return value === YesNoCode.YES.code;
}

/** 따로 켜고 끄는 모드 (FRIEND 친구찾기, DATING 소개팅/맞선). 친구·채팅·알림이 모드마다 따로 있다 */
export const MEMBER_MODES = ['FRIEND', 'DATING'] as const;
export type MemberMode = (typeof MEMBER_MODES)[number];

/** 서버 코드 이름 → "모름" 코드. 프로필에 보여 주지 않고, 이상형 조건으로도 고르지 않는다 */
export const UNKNOWN_CODE: Record<string, string | undefined> = { mbti: 'NONE', bloodType: 'UNK' };
