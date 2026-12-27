/** 닉네임과 외모·성향 칸 */
import { useTranslation } from 'react-i18next';
import { useIsRequired } from './requiredFields';
import { SignupCodeField } from './SignupCodeField';
import { SignupTextField } from './SignupTextField';

export function NicknameField() {
  const { t } = useTranslation('auth');
  return (
    <SignupTextField name="nickname" maxLength={10} hint={t('signup.hint.nickname')} required />
  );
}

export function AppearanceFields() {
  return (
    <>
      <SignupTextField
        name="height"
        keyboardType="decimal-pad"
        maxLength={5}
        required={useIsRequired('height')}
      />
      <SignupCodeField name="bodyType" />
      <SignupCodeField name="mbti" />
      <SignupCodeField name="bloodType" />
    </>
  );
}
