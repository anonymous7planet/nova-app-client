/** 학력과 학교(선택), 직업, 소득 칸 */
import { useIsRequired } from './requiredFields';
import { SignupCodeField } from './SignupCodeField';
import { SignupTextField } from './SignupTextField';

const SCHOOLS = ['elementarySchool', 'middleSchool', 'highSchool', 'university', 'major'] as const;

export function EducationFields() {
  return (
    <>
      <SignupCodeField name="educationLevel" />
      {SCHOOLS.map((name) => (
        <SignupTextField key={name} name={name} maxLength={100} />
      ))}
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
  return (
    <>
      <SignupCodeField name="jobCategory" />
      <SignupTextField name="jobDetail" maxLength={100} required={useIsRequired('jobDetail')} />
    </>
  );
}

export function IncomeField() {
  return <SignupCodeField name="incomeRange" />;
}
