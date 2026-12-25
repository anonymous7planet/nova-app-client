/** 회원가입 ① 계정·연락처: 이메일(+인증), 비밀번호, 이름, 휴대폰, 본인인증, 주소 */
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { env } from '@/shared/config/env';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { verifyIdentity } from '../api/identityVerification';
import type { SignupFormValues } from '../model/schema';
import { AddressFields } from './AddressFields';
import { EmailVerificationField } from './EmailVerificationField';
import { SignupTextField } from './SignupTextField';

export function AccountStep() {
  const { t } = useTranslation('auth');
  return (
    <>
      <EmailVerificationField />
      <SignupTextField
        name="password"
        kind="password"
        autoComplete="new-password"
        hint={t('signup.hint.password')}
        required
      />
      <SignupTextField
        name="passwordConfirm"
        kind="password"
        autoComplete="new-password"
        required
      />
      <SignupTextField name="name" autoComplete="name" maxLength={50} required />
      <SignupTextField
        name="phoneNumber"
        keyboardType="phone-pad"
        autoComplete="tel"
        placeholder={t('signup.placeholder.phoneNumber')}
        required
      />
      <IdentityField />
      <AddressFields />
    </>
  );
}

/** 본인인증 버튼. 인증하면 CI 값을 폼에 넣고 "완료" 로 바뀐다 */
function IdentityField() {
  const { t } = useTranslation('auth');
  const { control, setValue, setError, formState } = useFormContext<SignupFormValues>();
  const [isVerifying, setIsVerifying] = useState(false);
  const isVerified = useWatch({ control, name: 'ci' }) !== '';

  const verify = async () => {
    setIsVerifying(true);
    try {
      const { ci } = await verifyIdentity();
      setValue('ci', ci, { shouldValidate: true });
    } catch {
      setError('ci', { type: 'identity', message: 'auth:signup.identity.failed' });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <FormField label={t('signup.field.identity')} error={formState.errors.ci?.message} required>
      {isVerified ? (
        <Text className="rounded-lg bg-success/10 p-3 text-sm font-medium text-success">
          ✓ {t('signup.identity.done')}
        </Text>
      ) : (
        <Button variant="outline" loading={isVerifying} onPress={() => void verify()}>
          {t('signup.identity.button')}
        </Button>
      )}
      {env.isDev && !isVerified && (
        <Text className="text-xs text-muted-foreground">{t('signup.identity.devNotice')}</Text>
      )}
    </FormField>
  );
}
