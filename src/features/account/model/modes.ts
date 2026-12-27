import type { Modes, ServiceMode } from './types';

/** 모자란 항목을 채우는 화면 */
export type RequiredPlace = 'photos' | 'profile' | 'preference';

/** 소개팅/맞선 필수 항목과 채우는 곳. 여기 없는 새 항목은 프로필에서 채운다고 보고 "그 밖의 항목" 으로 보여 준다 */
const PLACES = {
  PHOTO: 'photos',
  ID_PHOTO: 'photos',
  HOBBY: 'profile',
  INTRODUCTION: 'profile',
  HEIGHT: 'profile',
  JOB: 'profile',
  SMOKING: 'profile',
  DRINKING: 'profile',
  EDUCATION: 'profile',
  INCOME: 'profile',
  BODY_TYPE: 'profile',
  RELIGION: 'profile',
  MARITAL_STATUS: 'profile',
  CHILDREN: 'profile',
  MARRIAGE_PLAN: 'profile',
  SIBLING: 'profile',
  MBTI: 'profile',
  BLOOD_TYPE: 'profile',
  PREFERENCE: 'preference',
} as const satisfies Record<string, RequiredPlace>;
export type RequiredItem = keyof typeof PLACES | 'UNKNOWN';

const PLACE_ORDER: readonly RequiredPlace[] = ['photos', 'profile', 'preference'];

/** 이 서비스를 쓰려면 더 채워야 하는 항목 코드 */
export function missingItemsOf(modes: Modes, serviceMode: ServiceMode): string[] {
  return modes.requirements.find((item) => item.serviceMode === serviceMode)?.missingItems ?? [];
}

/** 소개팅/맞선을 켰지만 항목이 모자라 소개가 멈췄는지 */
export function isDatingPaused(modes: Modes): boolean {
  return modes.datingEnabled && missingItemsOf(modes, modes.serviceMode).length > 0;
}

const isKnown = (code: string): code is keyof typeof PLACES => Object.hasOwn(PLACES, code);

/** 채우는 화면별로 묶는다. 모르는 항목은 하나로 합친다 */
export function groupByPlace(
  codes: readonly string[],
): { place: RequiredPlace; items: RequiredItem[] }[] {
  const items = [...new Set(codes.map((code): RequiredItem => (isKnown(code) ? code : 'UNKNOWN')))];
  const placeOf = (item: RequiredItem) => (item === 'UNKNOWN' ? 'profile' : PLACES[item]);
  return PLACE_ORDER.map((place) => ({
    place,
    items: items.filter((item) => placeOf(item) === place),
  })).filter((group) => group.items.length > 0);
}

/**
 * 어느 서비스의 필수 항목을 볼지. 켜려다 막혀서 왔으면 그 서비스, 아니면 켜 둔 서비스다.
 * 친구찾기만 쓰면 없다.
 */
export function toDatingService(
  requested: string | undefined,
  modes: Modes | undefined,
): ServiceMode | null {
  if (requested === 'DATE' || requested === 'MATCH') return requested;
  return modes?.datingEnabled ? modes.serviceMode : null;
}
