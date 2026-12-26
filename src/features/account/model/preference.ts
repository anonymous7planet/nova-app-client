/**
 * 이상형 폼 ↔ 서버 값
 *
 * 묶음별로 저장한다. 보낸 묶음 안에서 뺀 조건은 지워지므로, 비운 칸도 `null`·빈 목록으로 보낸다.
 */
import { z } from 'zod';
import type { YesNo } from '@/shared/api/codes';
import type { Preference, ServiceMode } from './types';

export const AGE_RANGE = { min: 19, max: 99 } as const;
export const HEIGHT_RANGE = { min: 50, max: 250 } as const;
/** 고를 수 있는 시/도 수 */
export const PREFERENCE_CITY_MAX = 3;

/** 서버 코드 목록에서 고르는 조건 (폼 이름 → 서버 코드 이름) */
export const PREFERENCE_CODES = {
  maritalStatuses: 'maritalStatus',
  marriagePlans: 'marriagePlan',
  bodyTypes: 'bodyType',
  mbtis: 'mbti',
  bloodTypes: 'bloodType',
  educationLevels: 'educationLevel',
  jobCategories: 'jobCategory',
  incomeRanges: 'incomeRange',
  religions: 'religion',
  siblingOrders: 'siblingOrder',
  hobbies: 'hobby',
} as const satisfies Partial<Record<keyof Preference, string>>;
type CodeListName = keyof typeof PREFERENCE_CODES;
const PREFERENCE_CODE_NAMES = Object.keys(PREFERENCE_CODES) as CodeListName[];

/** 묶음마다 들어 있는 조건 (nova-api `PreferenceDto.PatchRequest`). 화면에도 이 순서로 나온다 */
export const PREFERENCE_GROUP_FIELDS = {
  basic: ['minAge', 'maxAge', 'minHeight', 'maxHeight', 'cities'],
  hobby: ['hobbies'],
  appearance: ['bodyTypes', 'mbtis', 'bloodTypes'],
  career: ['jobCategories', 'incomeRanges', 'educationLevels'],
  lifestyle: ['smoker', 'drinker', 'religions'],
  family: ['maritalStatuses', 'hasChildren', 'marriagePlans', 'siblingOrders'],
} as const satisfies Record<string, readonly (keyof Preference)[]>;
export type PreferenceGroup = keyof typeof PREFERENCE_GROUP_FIELDS;
const PREFERENCE_GROUPS = Object.keys(PREFERENCE_GROUP_FIELDS) as PreferenceGroup[];

/** 맞선에서만 보여 주는 조건: 연 소득과 결혼·가족 묶음 */
const MATCH_ONLY = new Set<keyof Preference>(['incomeRanges', ...PREFERENCE_GROUP_FIELDS.family]);

/** 묶음에서 이 서비스에 보여 줄 조건. 숨긴 조건도 저장할 때는 원래 값을 함께 보낸다 */
export function preferenceFieldsOf(
  group: PreferenceGroup,
  service: ServiceMode | null,
): (keyof Preference)[] {
  return PREFERENCE_GROUP_FIELDS[group].filter(
    (name) => service !== 'DATE' || !MATCH_ONLY.has(name),
  );
}

/** 묶음 이름의 번역 키 (`member:preference.group.*`). 연 소득을 숨기면 이름에서도 뺀다 */
export function preferenceGroupName(group: PreferenceGroup, service: ServiceMode | null) {
  return group === 'career' && service === 'DATE' ? 'careerWithoutIncome' : group;
}

/** 이 서비스에 보여 줄 묶음 */
export function preferenceGroupsOf(service: ServiceMode | null): PreferenceGroup[] {
  return PREFERENCE_GROUPS.filter((group) => preferenceFieldsOf(group, service).length > 0);
}

const optionalNumber = ({ min, max }: { min: number; max: number }) =>
  z
    .string()
    .trim()
    .refine(
      (value) => {
        if (value === '') return true;
        return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;
      },
      `member:preference.error.${min === AGE_RANGE.min ? 'age' : 'height'}`,
    );

const codeList = z.array(z.string());

const isOrdered = (min: string, max: string) => min === '' || max === '' || +min <= +max;

export const preferenceSchema = z
  .object({
    minAge: optionalNumber(AGE_RANGE),
    maxAge: optionalNumber(AGE_RANGE),
    minHeight: optionalNumber(HEIGHT_RANGE),
    maxHeight: optionalNumber(HEIGHT_RANGE),
    cities: codeList.max(PREFERENCE_CITY_MAX),
    ...(Object.fromEntries(PREFERENCE_CODE_NAMES.map((name) => [name, codeList])) as Record<
      CodeListName,
      typeof codeList
    >),
    /** '' 이면 상관없음 */
    smoker: z.string(),
    drinker: z.string(),
    hasChildren: z.string(),
  })
  .refine((v) => isOrdered(v.minAge, v.maxAge), {
    path: ['maxAge'],
    message: 'member:preference.error.order',
  })
  .refine((v) => isOrdered(v.minHeight, v.maxHeight), {
    path: ['maxHeight'],
    message: 'member:preference.error.order',
  });
export type PreferenceFormValues = z.infer<typeof preferenceSchema>;

const toText = (value: number | null | undefined) => (value == null ? '' : String(value));
const toNumber = (value: string) => (value.trim() === '' ? null : Number(value));
const toYesNoOrNull = (value: string) => (value === '' ? null : (value as YesNo));

/** 서버는 정하지 않은 항목을 보내지 않을 수도 있어 `Partial` 로 받는다 */
export function toPreferenceForm(preference: Partial<Preference>): PreferenceFormValues {
  const lists = Object.fromEntries(
    PREFERENCE_CODE_NAMES.map((name) => [name, preference[name] ?? []]),
  ) as Record<CodeListName, string[]>;
  return {
    ...lists,
    cities: preference.cities ?? [],
    minAge: toText(preference.minAge),
    maxAge: toText(preference.maxAge),
    minHeight: toText(preference.minHeight),
    maxHeight: toText(preference.maxHeight),
    smoker: preference.smoker ?? '',
    drinker: preference.drinker ?? '',
    hasChildren: preference.hasChildren ?? '',
  };
}

/** 정해 둔 조건 중 이 서비스에 보여 주는 것의 수. 나이와 키는 최소·최대를 묶어 하나로 센다 */
export function countPreference(
  preference: Partial<Preference>,
  service: ServiceMode | null = null,
): number {
  const visible = preferenceGroupsOf(service)
    .flatMap((group) => preferenceFieldsOf(group, service))
    .map((name) => [name, preference[name]]);
  const { minAge, maxAge, minHeight, maxHeight, ...rest } = Object.fromEntries(
    visible,
  ) as Partial<Preference>;
  const ranges = [minAge ?? maxAge, minHeight ?? maxHeight];
  return [...ranges, ...Object.values(rest)].filter((value) =>
    Array.isArray(value) ? value.length > 0 : value != null,
  ).length;
}

export function toPreference(values: PreferenceFormValues): Preference {
  return {
    ...values,
    minAge: toNumber(values.minAge),
    maxAge: toNumber(values.maxAge),
    minHeight: toNumber(values.minHeight),
    maxHeight: toNumber(values.maxHeight),
    smoker: toYesNoOrNull(values.smoker),
    drinker: toYesNoOrNull(values.drinker),
    hasChildren: toYesNoOrNull(values.hasChildren),
  };
}

/** 이 묶음만 담은 요청 */
export function toPreferencePatch(group: PreferenceGroup, values: PreferenceFormValues) {
  const preference = toPreference(values);
  const entries = PREFERENCE_GROUP_FIELDS[group].map((name) => [name, preference[name]]);
  return { [group]: Object.fromEntries(entries) as Partial<Preference> };
}
