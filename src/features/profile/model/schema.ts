/**
 * 프로필 수정 폼 도우미. 검사 규칙은 features/signup 의 `profileGroupSchema` 에 있다.
 */
import type { ProfileFormValues } from '@/features/signup';
import { fromYesNo, YesNoCode } from '@/shared/api/codes';
import type { MyInfo } from './types';

/** 숫자 → 입력칸 글자. 비었거나 0 이면 빈칸 (서버는 비운 양을 0 으로 저장한다) */
const amountText = (value: number | null | undefined) => (value ? String(value) : '');

/**
 * 서버 내 정보 → 프로필 수정 폼 기본값
 *
 * - `null` 은 빈 글자로 바꾼다
 * - 흡연·음주가 "아니오" 면 상세 칸은 비운다
 * - 자기소개가 없고 꼭 써야 하면 빈 칸 1개를 둔다
 *
 * @example
 * useForm({ defaultValues: toProfileFormValues(myInfo, true) });
 */
export function toProfileFormValues(
  info: MyInfo,
  isIntroductionRequired: boolean,
): ProfileFormValues {
  const smoker = info.isSmoker === YesNoCode.YES.code;
  const introductions = info.introductions ?? [];
  const drinker = info.isDrinker === YesNoCode.YES.code;

  return {
    city: info.account.city ?? '',
    district: info.account.district ?? '',
    nickname: info.nickname ?? '',
    height: info.height == null ? '' : String(info.height),
    bodyType: info.bodyType ?? '',
    mbti: info.mbti ?? '',
    bloodType: info.bloodType ?? '',
    educationLevel: info.educationLevel ?? '',
    elementarySchool: info.elementarySchool ?? '',
    middleSchool: info.middleSchool ?? '',
    highSchool: info.highSchool ?? '',
    university: info.university ?? '',
    major: info.major ?? '',
    kindergarten: info.kindergarten ?? '',
    graduateSchool: info.graduateSchool ?? '',
    graduateMajor: info.graduateMajor ?? '',
    schoolPublic: fromYesNo(info.schoolPublic),
    companyName: info.companyName ?? '',
    companyPublic: fromYesNo(info.companyPublic),
    specialties: [...(info.specialties ?? [])],
    jobCategory: info.jobCategory ?? '',
    jobDetail: info.jobDetail ?? '',
    incomeRange: info.incomeRange ?? '',
    religion: info.religion ?? '',
    isSmoker: info.isSmoker ?? '',
    smokingAmount: smoker ? amountText(info.smokingAmount) : '',
    smokeType: smoker ? (info.smokeType ?? '') : '',
    isDrinker: info.isDrinker ?? '',
    drinkingAmount: drinker ? amountText(info.drinkingAmount) : '',
    drinkingType: drinker ? (info.drinkingType ?? '') : '',
    maritalStatus: info.maritalStatus ?? '',
    hasChildren: info.hasChildren ?? '',
    marriagePlan: info.marriagePlan ?? '',
    siblingOrder: info.siblingOrder ?? '',
    hobbies: [...(info.hobbies ?? [])],
    introductions:
      introductions.length === 0 && isIntroductionRequired
        ? [{ title: '', content: '' }]
        : introductions.map(({ title, content }) => ({ title, content })),
  };
}
