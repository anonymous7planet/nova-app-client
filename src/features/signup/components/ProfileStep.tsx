/** 회원가입 ② 프로필: 사진, 닉네임, 생년월일, 성별, 지역, 관심사(선택) */
import { useTranslation } from 'react-i18next';
import { GenderCode } from '@/features/auth';
import { FormChoiceField } from '@/shared/ui/form';
import { useSignupAvailability } from '../hooks/useSignup';
import { isGenderAvailable } from '../model/availability';
import { SIGNUP_GENDERS } from '../model/codes';
import { toDateInput } from '../model/dateInput';
import { AddressFields } from './AddressFields';
import { NicknameField } from './BasicFields';
import { HobbyFields } from './IntroFields';
import { PhotoField } from './PhotoField';
import { SignupTextField } from './SignupTextField';

export function ProfileStep() {
  return (
    <>
      <PhotoField />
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
      <AddressFields />
      <HobbyFields />
    </>
  );
}

/** 성별: 정원이 찬 성별은 "(마감)" 표시하고 고를 수 없다 */
function GenderField() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { data: availability } = useSignupAvailability();
  const options = SIGNUP_GENDERS.map((value) => {
    const label = tCommon(GenderCode.fromCode(value)!.labelKey);
    return isGenderAvailable(availability, value)
      ? { value, label }
      : { value, label: t('signup.limit.genderClosed', { label }), disabled: true };
  });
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
