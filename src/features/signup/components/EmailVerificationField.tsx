/**
 * 회원가입 이메일 + 이메일 인증
 *
 * 1. "인증번호 받기" → 메일로 숫자 6자리 (5분 유효, 60초 뒤 다시 받기)
 * 2. 번호 확인 → 서버가 준 확인증(`emailVerificationToken`)을 폼에 넣는다
 * 3. 인증한 뒤 이메일을 바꾸면 확인증을 지우고 처음부터 다시 인증한다
 *
 * 오류는 알맞은 칸 아래에 서버 문구로 보여 준다.
 */
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { formatCountdown, useCountdown } from '@/shared/hooks/useCountdown';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { toast } from '@/shared/ui/toast/toastStore';
import { rules, VERIFICATION_CODE_RULE } from '@/shared/utils/validation';
import { SIGNUP_ERROR } from '../api/signupApi';
import { signupKeys, useRequestSignupEmailCode, useVerifySignupEmail } from '../hooks/useSignup';
import type { SignupFormValues } from '../model/schema';
import { SignupTextField } from './SignupTextField';

const { LENGTH, VALID_SECONDS, RESEND_COOLDOWN_SECONDS } = VERIFICATION_CODE_RULE;
const codeSchema = rules.verificationCode();

/** 이메일 칸에 보여 줄 서버 오류 */
const EMAIL_ERRORS = new Set<string>([
  SIGNUP_ERROR.EMAIL_ALREADY_EXISTS,
  SIGNUP_ERROR.REJOIN_NOT_ALLOWED,
  SIGNUP_ERROR.REJOIN_RESTRICTED_UNTIL,
]);
/** 인증번호 칸에 보여 줄 서버 오류 */
const CODE_ERRORS = new Set<string>([SIGNUP_ERROR.CODE_INVALID, SIGNUP_ERROR.CODE_EXPIRED]);
/** 가입 마감 (정원·오늘 인원) */
const LIMIT_ERRORS = new Set<string>([SIGNUP_ERROR.QUOTA_FULL, SIGNUP_ERROR.DAILY_LIMIT_EXCEEDED]);

export function EmailVerificationField() {
  const { t } = useTranslation('auth');
  const { control, trigger, getValues, setValue, setError, clearErrors, formState } =
    useFormContext<SignupFormValues>();
  const queryClient = useQueryClient();
  const requestCode = useRequestSignupEmailCode();
  const verify = useVerifySignupEmail();
  const validity = useCountdown();
  const cooldown = useCountdown();
  /** 인증번호를 보낸 이메일 (없으면 아직 안 보냄) */
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const isVerified = useWatch({ control, name: 'emailVerificationToken' }) !== '';

  /** 이메일을 바꾸면 처음부터 다시 인증 */
  const onEmailChange = (email: string) => {
    if ((sentTo === null && !isVerified) || email.trim() === sentTo) return;
    setSentTo(null);
    setCode('');
    setCodeError(undefined);
    validity.stop();
    cooldown.stop();
    if (isVerified) setValue('emailVerificationToken', '');
  };

  const sendCode = async () => {
    if (!(await trigger('email', { shouldFocus: true }))) return;
    const email = getValues('email').trim();
    try {
      await requestCode.mutateAsync(email);
    } catch (error) {
      const errorCode = isNovaApiError(error) ? error.code : '';
      const message = isNovaApiError(error) ? error.message : '';
      if (EMAIL_ERRORS.has(errorCode)) {
        setError('email', { message }, { shouldFocus: true });
      } else if (errorCode === SIGNUP_ERROR.TOO_MANY_REQUESTS || LIMIT_ERRORS.has(errorCode)) {
        setError('emailVerificationToken', { message });
        if (LIMIT_ERRORS.has(errorCode)) {
          void queryClient.invalidateQueries({ queryKey: signupKeys.availability });
        }
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
      return;
    }
    if (sentTo === email) toast.success(t('signup.emailVerification.resent'));
    setSentTo(email);
    setCode('');
    setCodeError(undefined);
    clearErrors('emailVerificationToken');
    validity.start(VALID_SECONDS);
    cooldown.start(RESEND_COOLDOWN_SECONDS);
  };

  const confirmCode = async () => {
    if (sentTo === null) return;
    const parsed = codeSchema.safeParse(code);
    if (!parsed.success) {
      setCodeError(parsed.error.issues[0]?.message);
      return;
    }
    try {
      const { emailVerificationToken } = await verify.mutateAsync({
        email: sentTo,
        code: parsed.data,
      });
      setValue('emailVerificationToken', emailVerificationToken, { shouldValidate: true });
      setCodeError(undefined);
      validity.stop();
      cooldown.stop();
    } catch (error) {
      if (isNovaApiError(error) && CODE_ERRORS.has(error.code)) {
        if (error.code === SIGNUP_ERROR.CODE_EXPIRED) validity.stop();
        setCodeError(error.message);
      } else if (isNovaApiError(error) && EMAIL_ERRORS.has(error.code)) {
        setError('email', { message: error.message }, { shouldFocus: true });
      } else {
        handleApiError(error);
      }
    }
  };

  const requestLabel = () => {
    if (sentTo === null) return t('signup.emailVerification.request');
    return cooldown.isRunning
      ? t('signup.emailVerification.resendIn', { seconds: cooldown.remaining })
      : t('signup.emailVerification.resend');
  };

  return (
    <>
      <SignupTextField
        name="email"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onEmailChange}
        required
      />
      <FormField
        label={t('signup.field.emailVerificationToken')}
        error={formState.errors.emailVerificationToken?.message}
        required
      >
        {isVerified ? (
          <Text className="rounded-lg bg-success/10 p-3 text-sm font-medium text-success">
            ✓ {t('signup.emailVerification.done')}
          </Text>
        ) : (
          <View className="gap-3">
            <Button
              variant="outline"
              disabled={cooldown.isRunning}
              loading={requestCode.isPending}
              onPress={() => void sendCode()}
            >
              {requestLabel()}
            </Button>
            {sentTo !== null && (
              <>
                <Text className="text-sm text-muted-foreground">
                  {t('signup.emailVerification.sent', { email: sentTo })}
                </Text>
                <FormField label={t('signup.emailVerification.code')} error={codeError}>
                  <View className="flex-row gap-2">
                    <Input
                      accessibilityLabel={t('signup.emailVerification.code')}
                      value={code}
                      onChangeText={setCode}
                      keyboardType="number-pad"
                      autoComplete="one-time-code"
                      maxLength={LENGTH}
                      placeholder={t('signup.emailVerification.codePlaceholder')}
                      onSubmitEditing={() => void confirmCode()}
                      invalid={!!codeError}
                      className="flex-1"
                    />
                    <Button loading={verify.isPending} onPress={() => void confirmCode()}>
                      {t('signup.emailVerification.confirm')}
                    </Button>
                  </View>
                  <Text
                    className={`text-xs ${validity.isRunning ? 'text-muted-foreground' : 'text-danger'}`}
                  >
                    {validity.isRunning
                      ? t('signup.emailVerification.remaining', {
                          time: formatCountdown(validity.remaining),
                        })
                      : t('signup.emailVerification.expired')}
                  </Text>
                </FormField>
              </>
            )}
          </View>
        )}
      </FormField>
    </>
  );
}
