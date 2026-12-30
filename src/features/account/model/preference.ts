/**
 * 이상형 폼 ↔ 서버 값
 *
 * 묶음별로 저장한다. 화면에 보이는 조건은 모두 골라야 저장할 수 있다("상관없음" 은 없다).
 * 화면에 안 보이는 조건은 저장해 둔 값을 그대로 함께 보낸다.
 */
import { z } from 'zod';
import type { YesNo } from '@/shared/api/codes';
import type { Preference, ServiceMode } from './types';

/** 고를 수 있는 나이. 서비스를 모르면 둘을 합친 범위 */
export const AGE_RANGES = {
  DATE: { min: 19, max: 30 },
  MATCH: { min: 24, max: 49 },
  UNKNOWN: { min: 19, max: 49 },
} as const;
export const ageRangeOf = (service: ServiceMode | null) => AGE_RANGES[service ?? 'UNKNOWN'];
export const HEIGHT_RANGE = { min: 140, max: 200, step: 5 } as const;

/** 고를 수 있는 숫자 목록 */
export function numberOptions({ min, max, step = 1 }: NumberRange): number[] {
  return Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step);
}
interface NumberRange {
  min: number;
  max: number;
  step?: number;
}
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

/** 하나만 고르는 조건. 서버 값은 목록이지만 화면에서는 값 하나로 다룬다 */
const SINGLE_CODES = ['jobCategories', 'educationLevels'] as const;
type SingleCodeName = (typeof SINGLE_CODES)[number];
const isSingle = (name: string): name is SingleCodeName =>
  (SINGLE_CODES as readonly string[]).includes(name);

/** 폼 값. 고르지 않은 칸은 '' 또는 빈 목록 */
export type PreferenceFormValues = Record<
  'minAge' | 'maxAge' | 'minHeight' | 'maxHeight' | 'smoker' | 'drinker' | 'hasChildren',
  string
> &
  Record<SingleCodeName, string> &
  Record<Exclude<CodeListName, SingleCodeName> | 'cities', string[]>;

const isReversed = (min: string, max: string) => min !== '' && max !== '' && +min > +max;

/** 이 묶음에서 화면에 보이는 칸을 모두 골랐는지 검사한다 */
export function preferenceSchema(group: PreferenceGroup, service: ServiceMode | null) {
  return z.custom<PreferenceFormValues>().superRefine((values, context) => {
    const fail = (name: string, message: string) =>
      context.addIssue({ code: 'custom', path: [name], message });
    for (const name of preferenceFieldsOf(group, service)) {
      if (values[name as keyof PreferenceFormValues].length === 0) fail(name, 'validation.select');
    }
    if (group === 'basic') {
      if (isReversed(values.minAge, values.maxAge)) {
        fail('maxAge', 'member:preference.error.order');
      }
      if (isReversed(values.minHeight, values.maxHeight)) {
        fail('maxHeight', 'member:preference.error.order');
      }
      if (values.cities.length > PREFERENCE_CITY_MAX) fail('cities', 'validation.select');
    }
  });
}

/** 고를 수 없는 값(범위 밖, 5cm 단위가 아님)은 고르지 않은 것으로 본다 */
const toChoice = (value: number | null | undefined, range: NumberRange) =>
  value != null && numberOptions(range).includes(value) ? String(value) : '';
const toNumber = (value: string) => (value === '' ? null : Number(value));
const toYesNoOrNull = (value: string) => (value === '' ? null : (value as YesNo));

/** 서버는 정하지 않은 항목을 보내지 않을 수도 있어 `Partial` 로 받는다 */
export function toPreferenceForm(
  preference: Partial<Preference>,
  service: ServiceMode | null = null,
): PreferenceFormValues {
  const lists = Object.fromEntries(
    PREFERENCE_CODE_NAMES.map((name) => {
      const codes = preference[name] ?? [];
      // 여러 개를 골라 두었던 칸은 하나를 다시 고르게 비워 둔다
      return [name, isSingle(name) ? (codes.length === 1 ? codes[0] : '') : codes];
    }),
  ) as Pick<PreferenceFormValues, CodeListName>;
  const age = ageRangeOf(service);
  return {
    ...lists,
    cities: preference.cities ?? [],
    minAge: toChoice(preference.minAge, age),
    maxAge: toChoice(preference.maxAge, age),
    minHeight: toChoice(preference.minHeight, HEIGHT_RANGE),
    maxHeight: toChoice(preference.maxHeight, HEIGHT_RANGE),
    smoker: preference.smoker ?? '',
    drinker: preference.drinker ?? '',
    hasChildren: preference.hasChildren ?? '',
  };
}

/** 묶음의 보이는 칸이 모두 정해졌는지. "상관없음"·빈 값·범위 밖 값이 있으면 다시 골라야 한다 */
export function isGroupSet(
  group: PreferenceGroup,
  preference: Partial<Preference>,
  service: ServiceMode | null,
): boolean {
  const values = toPreferenceForm(preference, service);
  return preferenceFieldsOf(group, service).every((name) => {
    // 여러 개를 골라 둔 직업군·학력은 저장된 값이 있으므로 정한 것으로 본다
    if (isSingle(name)) return (preference[name]?.length ?? 0) > 0;
    return values[name as keyof PreferenceFormValues].length > 0;
  });
}

/**
 * 정해 둔 조건 중 이 서비스에 보여 주는 것의 수. 나이와 키는 최소·최대를 묶어 하나로 센다.
 * 정하지 않은 묶음이 하나라도 있으면 0 (이상형을 아직 정하지 않음)
 */
export function countPreference(
  preference: Partial<Preference>,
  service: ServiceMode | null = null,
): number {
  if (!preferenceGroupsOf(service).every((group) => isGroupSet(group, preference, service))) {
    return 0;
  }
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
  const singles = Object.fromEntries(
    SINGLE_CODES.map((name) => [name, values[name] === '' ? [] : [values[name]]]),
  ) as Record<SingleCodeName, string[]>;
  return {
    ...values,
    ...singles,
    minAge: toNumber(values.minAge),
    maxAge: toNumber(values.maxAge),
    minHeight: toNumber(values.minHeight),
    maxHeight: toNumber(values.maxHeight),
    smoker: toYesNoOrNull(values.smoker),
    drinker: toYesNoOrNull(values.drinker),
    hasChildren: toYesNoOrNull(values.hasChildren),
  };
}

/**
 * 이 묶음만 담은 요청. 화면에 안 보이는 조건은 `saved` 값을 그대로 보낸다
 * (폼으로 바꾸면서 값이 달라지지 않게).
 */
export function toPreferencePatch(
  group: PreferenceGroup,
  values: PreferenceFormValues,
  saved: Partial<Preference>,
  service: ServiceMode | null,
) {
  const preference = toPreference(values);
  const visible = preferenceFieldsOf(group, service);
  const entries = PREFERENCE_GROUP_FIELDS[group].map((name) => [
    name,
    visible.includes(name) ? preference[name] : (saved[name] ?? preference[name]),
  ]);
  return { [group]: Object.fromEntries(entries) as Partial<Preference> };
}
