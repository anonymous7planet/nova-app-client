/**
 * 프로필 묶음 (nova-api `MemberProfileDto.ProfilePatchRequest`)
 *
 * 보낸 묶음만 바뀌지만, 묶음 안에서 뺀 항목은 비워진다. 그래서 묶음의 칸은 모두 보낸다.
 */
import { isDistrictOf } from './districts';
import { z } from 'zod';
import {
  HOBBY_RANGE,
  introductionSchema,
  INTRODUCTION_LIMIT,
  optionalText,
  DISTRICT_CHECK,
  profileShape,
  toProfileRequest,
  type ProfileFormValues,
} from './schema';
import type { ProfileRequest } from './types';

/** 묶음마다 들어 있는 칸. 화면에도 이 순서로 나온다 */
export const PROFILE_GROUP_FIELDS = {
  basic: ['nickname', 'city', 'district'],
  hobby: ['hobbies'],
  introduction: ['introductions'],
  appearance: ['height', 'bodyType', 'mbti', 'bloodType'],
  job: ['jobCategory', 'jobDetail', 'incomeRange'],
  lifestyle: [
    'isSmoker',
    'smokingAmount',
    'smokeType',
    'isDrinker',
    'drinkingAmount',
    'drinkingType',
    'religion',
  ],
  education: [
    'educationLevel',
    'elementarySchool',
    'middleSchool',
    'highSchool',
    'university',
    'major',
  ],
  family: ['maritalStatus', 'hasChildren', 'marriagePlan', 'siblingOrder'],
} as const satisfies Record<string, readonly (keyof ProfileFormValues)[]>;
export type ProfileGroup = keyof typeof PROFILE_GROUP_FIELDS;
export const PROFILE_GROUPS = Object.keys(PROFILE_GROUP_FIELDS) as ProfileGroup[];

/** 어느 회원이든 비울 수 없는 칸 */
export const ALWAYS_REQUIRED = ['nickname', 'city', 'district'] as const;

/** 꼭 채우지 않아도 될 때의 규칙. 여기 없는 칸은 늘 `profileShape` 를 쓴다 */
const OPTIONAL_SHAPE: Partial<Record<keyof ProfileFormValues, z.ZodType>> = {
  hobbies: z.array(z.string()).max(HOBBY_RANGE.max),
  introductions: z.array(introductionSchema).max(INTRODUCTION_LIMIT.max),
  height: z.union([z.literal(''), profileShape.height]),
  bodyType: z.string(),
  mbti: z.string(),
  bloodType: z.string(),
  jobCategory: z.string(),
  jobDetail: optionalText(100),
  incomeRange: z.string(),
  isSmoker: z.string(),
  isDrinker: z.string(),
  religion: z.string(),
  educationLevel: z.string(),
  maritalStatus: z.string(),
  hasChildren: z.string(),
  marriagePlan: z.string(),
  siblingOrder: z.string(),
};

/** 이 묶음의 칸만 검사하는 규칙. 다른 묶음의 값은 그대로 통과한다 */
export function profileGroupSchema(group: ProfileGroup, required: ReadonlySet<string>) {
  const shape = Object.fromEntries(
    PROFILE_GROUP_FIELDS[group].map((name) => [
      name,
      (required.has(name) ? undefined : OPTIONAL_SHAPE[name]) ?? profileShape[name],
    ]),
  );
  // 칸을 골라 만들어 타입이 넓어진다. 나머지 칸은 looseObject 가 남겨 두므로 전체 폼 값과 같다
  const schema = z.looseObject(shape);
  const checked = group === 'basic' ? schema.refine(isDistrictOf, DISTRICT_CHECK) : schema;
  return checked as unknown as z.ZodType<ProfileFormValues, ProfileFormValues>;
}

/** 폼 값 → 이 묶음만 담은 요청. 비운 칸은 `null` 로 보낸다 */
export function toProfilePatch(group: ProfileGroup, values: ProfileFormValues) {
  const request: ProfileRequest = toProfileRequest(values);
  const entries = PROFILE_GROUP_FIELDS[group].map((name) => {
    const value = request[name];
    return [name, value === '' ? null : value];
  });
  return { [group]: Object.fromEntries(entries) as Partial<ProfileRequest> };
}
