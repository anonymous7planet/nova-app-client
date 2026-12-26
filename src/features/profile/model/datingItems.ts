/** 소개팅·맞선에 필요한 항목이 어느 묶음의 어느 칸인지 */
import {
  ALWAYS_REQUIRED,
  PROFILE_GROUP_FIELDS,
  PROFILE_GROUPS,
  type ProfileFormValues,
  type ProfileGroup,
  type ProfileView,
} from '@/features/signup';

/** 채우려는 서비스. 친구찾기만 쓰면 없다 */
export type DatingService = 'DATE' | 'MATCH';

type Fields = readonly (keyof ProfileFormValues)[];

/** 소개팅과 맞선 모두 필요 (서버 항목 코드 → 칸) */
const COMMON_ITEMS: Record<string, Fields> = {
  HOBBY: ['hobbies'],
  INTRODUCTION: ['introductions'],
  HEIGHT: ['height'],
  JOB: ['jobCategory', 'jobDetail'],
  SMOKING: ['isSmoker'],
  DRINKING: ['isDrinker'],
};
/** 맞선에만 필요 */
const MATCH_ITEMS: Record<string, Fields> = {
  EDUCATION: ['educationLevel'],
  INCOME: ['incomeRange'],
  BODY_TYPE: ['bodyType'],
  RELIGION: ['religion'],
  MARITAL_STATUS: ['maritalStatus'],
  CHILDREN: ['hasChildren'],
  MARRIAGE_PLAN: ['marriagePlan'],
  SIBLING: ['siblingOrder'],
  MBTI: ['mbti'],
  BLOOD_TYPE: ['bloodType'],
};
const ALL_ITEMS = new Map(Object.entries({ ...COMMON_ITEMS, ...MATCH_ITEMS }));

/** 친구찾기만 쓰는 회원에게도 위에 두는 묶음 */
const FRIEND_GROUPS: readonly ProfileGroup[] = ['basic', 'hobby'];

/** 꼭 채워야 하는 칸 이름 */
export function requiredFieldsOf(service: DatingService | null): ReadonlySet<string> {
  return new Set([
    ...ALWAYS_REQUIRED,
    ...(service ? Object.values(COMMON_ITEMS).flat() : []),
    ...(service === 'MATCH' ? Object.values(MATCH_ITEMS).flat() : []),
  ]);
}

/**
 * 화면에 보여 줄 묶음 (주소 `/profile-edit/{묶음}`)
 *
 * 연 소득은 맞선에만 필요하다. 소개팅 회원에게는 직업·소득 묶음에서 떼어 `income` 으로 따로 둔다.
 */
export type ProfileSection = ProfileGroup | 'income';
export const PROFILE_SECTIONS: readonly ProfileSection[] = [...PROFILE_GROUPS, 'income'];

/** 화면에 나올 입력칸과 제목. 소개팅 회원의 직업·소득 묶음은 직업만 보여 준다 */
export function toView(section: ProfileSection, service: DatingService | null): ProfileView {
  return section === 'job' && service === 'DATE' ? 'occupation' : section;
}

/** 저장할 때 보내는 묶음. 연 소득은 직업·소득 묶음으로 보낸다 */
export function toPatchGroup(section: ProfileSection): ProfileGroup {
  return section === 'income' ? 'job' : section;
}

/** 이 서비스에 필요한 묶음(위)과 필요 없는 묶음(아래) */
export function splitGroups(service: DatingService | null): {
  needed: ProfileSection[];
  others: ProfileSection[];
} {
  const required = requiredFieldsOf(service);
  const isNeeded = (group: ProfileGroup) =>
    FRIEND_GROUPS.includes(group) ||
    // 학력은 소개팅에서도 보여 주지만, 필수인지는 서버가 정한다
    (service === 'DATE' && group === 'education') ||
    (service !== null && PROFILE_GROUP_FIELDS[group].some((name) => required.has(name)));
  return {
    needed: PROFILE_GROUPS.filter(isNeeded),
    others: [
      ...(service === 'DATE' ? (['income'] as const) : []),
      ...PROFILE_GROUPS.filter((group) => !isNeeded(group)),
    ],
  };
}

/** 묶음에 남은 필수 항목 수. 사진·이상형처럼 프로필에 없는 코드는 세지 않는다 */
export function countMissing(missingItems: readonly string[], section?: ProfileSection): number {
  const fields: Fields | null = section
    ? section === 'income'
      ? ['incomeRange']
      : PROFILE_GROUP_FIELDS[section]
    : null;
  return missingItems.filter((code) => {
    const target = ALL_ITEMS.get(code)?.[0];
    return target !== undefined && (fields === null || fields.includes(target));
  }).length;
}
