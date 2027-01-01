/** 프로필 수정 화면의 묶음별 입력칸. 닉네임·지역·관심사는 회원가입과 같은 칸을 쓴다 */
import type { ComponentType } from 'react';
import type { ProfileGroup } from '../model/profileGroups';
import { AddressFields } from './AddressFields';
import { AppearanceFields, NicknameField } from './BasicFields';
import { EducationFields, IncomeField, JobFields, OccupationFields } from './CareerFields';
import { HobbyFields, IntroductionFields, SpecialtyFields } from './IntroFields';
import { FamilyFields, LifestyleFields } from './LifeFields';
import { RequiredFieldsContext } from './requiredFields';

/** 묶음 이름, 또는 직업·소득 묶음을 둘로 나눠 보여 줄 때의 직업(`occupation`)과 소득(`income`) */
export type ProfileView = ProfileGroup | 'occupation' | 'income';

const FIELDS: Record<ProfileView, ComponentType> = {
  basic: BasicFields,
  hobby: HobbyAndSpecialtyFields,
  introduction: IntroductionFields,
  appearance: AppearanceFields,
  job: JobFields,
  occupation: OccupationFields,
  income: IncomeField,
  lifestyle: LifestyleFields,
  education: EducationFields,
  family: FamilyFields,
};

export interface ProfileGroupFieldsProps {
  view: ProfileView;
  /** 꼭 채워야 하는 칸 이름 */
  required: ReadonlySet<string>;
}

export function ProfileGroupFields({ view, required }: ProfileGroupFieldsProps) {
  const Fields = FIELDS[view];
  return (
    <RequiredFieldsContext value={required}>
      <Fields />
    </RequiredFieldsContext>
  );
}

function BasicFields() {
  return (
    <>
      <NicknameField />
      <AddressFields />
    </>
  );
}

// 특기는 가입 때는 받지 않는다
function HobbyAndSpecialtyFields() {
  return (
    <>
      <HobbyFields />
      <SpecialtyFields />
    </>
  );
}
