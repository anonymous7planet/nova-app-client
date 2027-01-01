/** 학력과 학교(선택), 직업과 회사명(선택), 소득 칸 */
import { useWatch } from 'react-hook-form';
import { PublicSwitch } from './PublicSwitch';
import { useIsRequired } from './requiredFields';
import { SignupCodeField } from './SignupCodeField';
import { SignupTextField } from './SignupTextField';

const SCHOOLS = [
  'kindergarten',
  'elementarySchool',
  'middleSchool',
  'highSchool',
  'university',
  'major',
  'graduateSchool',
  'graduateMajor',
] as const;

export function EducationFields() {
  return (
    <>
      <SignupCodeField name="educationLevel" />
      {SCHOOLS.map((name) => (
        <SignupTextField key={name} name={name} maxLength={100} />
      ))}
      <PublicSwitch name="schoolPublic" />
    </>
  );
}

export function JobFields() {
  return (
    <>
      <OccupationFields />
      <IncomeField />
    </>
  );
}

export function OccupationFields() {
  const companyName = useWatch({ name: 'companyName' }) as string;
  return (
    <>
      <SignupCodeField name="jobCategory" />
      <SignupTextField name="jobDetail" maxLength={100} required={useIsRequired('jobDetail')} />
      <SignupTextField name="companyName" maxLength={100} />
      {companyName.trim() !== '' && <PublicSwitch name="companyPublic" />}
    </>
  );
}

export function IncomeField() {
  return <SignupCodeField name="incomeRange" />;
}
