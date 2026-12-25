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

/** `isEditing`: 프로필 수정 화면. 바꿀 수 없는 생년월일·성별을 숨긴다 */
export function BasicStep({ isEditing = false }: { isEditing?: boolean }) {
  const { t } = useTranslation('auth');
  return (
    <Section title={t('signup.section.basic')}>
      <SignupTextField name="nickname" maxLength={10} hint={t('signup.hint.nickname')} required />
      {!isEditing && (
        <>
          <SignupTextField
            name="birthDate"
            keyboardType="number-pad"
            placeholder="1995-03-21"
            maxLength={10}
            format={toDateInput}
            required
          />
          <GenderField />
        </>
      )}
      <SignupTextField name="height" keyboardType="decimal-pad" maxLength={5} required />
      <SignupCodeField name="bodyType" />
      <SignupCodeField name="mbti" />
      <SignupCodeField name="bloodType" />
    </Section>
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
