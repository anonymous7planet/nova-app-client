/** 회원가입 ② 기본 프로필: 닉네임, 생년월일, 성별, 키, 체형, MBTI, 혈액형 */
import { useTranslation } from 'react-i18next';
import { GenderCode } from '@/features/auth';
import { FormChoiceField } from '@/shared/ui/form';
import { useSignupAvailability } from '../hooks/useSignup';
import { isGenderAvailable } from '../model/availability';
import { toDateInput } from '../model/dateInput';
import { Section } from './Section';
import { SignupCodeField } from './SignupCodeField';
import { SignupTextField } from './SignupTextField';

export function BasicStep() {
  const { t } = useTranslation('auth');
  return (
    <Section title={t('signup.section.basic')}>
      <NicknameField />
      <SignupTextField
        name="birthDate"
        keyboardType="number-pad"
        placeholder="1995-03-21"
        maxLength={10}
        format={toDateInput}
        required
      />
      <GenderField />
      <AppearanceFields />
    </Section>
  );
}

export function NicknameField() {
  const { t } = useTranslation('auth');
  return (
    <SignupTextField name="nickname" maxLength={10} hint={t('signup.hint.nickname')} required />
  );
}

export function AppearanceFields() {
  return (
    <>
      <SignupTextField name="height" keyboardType="decimal-pad" maxLength={5} required />
      <SignupCodeField name="bodyType" />
      <SignupCodeField name="mbti" />
      <SignupCodeField name="bloodType" />
    </>
  );
}

/** 성별: 정원이 찬 성별은 "(마감)" 표시하고 고를 수 없다 */
function GenderField() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { data: availability } = useSignupAvailability();
  const options = GenderCode.options(tCommon).map((option) =>
    isGenderAvailable(availability, option.value)
      ? option
      : {
          ...option,
          label: t('signup.limit.genderClosed', { label: option.label }),
          disabled: true,
        },
  );
  return (
    <FormChoiceField
      name="gender"
      kind="chips"
      label={t('signup.field.gender')}
      options={options}
      required
    />
  );
}
