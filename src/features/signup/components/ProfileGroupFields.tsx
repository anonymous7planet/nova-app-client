/** 프로필 수정 화면의 묶음별 입력칸. 회원가입 단계와 같은 칸을 쓴다 */
import type { ComponentType } from 'react';
import type { ProfileGroup } from '../model/profileGroups';
import { AddressFields } from './AddressFields';
import { AppearanceFields, NicknameField } from './BasicStep';
import { EducationFields, IncomeField, JobFields, OccupationFields } from './CareerStep';
import { HobbyFields, IntroductionFields } from './IntroStep';
import { FamilyFields, LifestyleFields } from './LifeStep';
import { RequiredFieldsContext } from './requiredFields';

/** 묶음 이름, 또는 직업·소득 묶음을 둘로 나눠 보여 줄 때의 직업(`occupation`)과 소득(`income`) */
export type ProfileView = ProfileGroup | 'occupation' | 'income';

const FIELDS: Record<ProfileView, ComponentType> = {
  basic: BasicFields,
  hobby: HobbyFields,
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
