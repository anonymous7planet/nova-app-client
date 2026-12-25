/**
 * 비밀번호 찾기 ② 인증번호 + 새 비밀번호
 *
 * 성공하면 서버가 모든 기기를 로그아웃시키고 토큰을 주지 않으므로, 로그인 화면으로 보낸다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { formatCountdown, useCountdown } from '@/shared/hooks/useCountdown';
import { Button } from '@/shared/ui/Button';
import { FormTextField } from '@/shared/ui/form';
import { Notice } from '@/shared/ui/Notice';
import { toast } from '@/shared/ui/toast/toastStore';
import { PASSWORD_RESET_RULE, RECOVERY_ERROR } from '../api/recoveryApi';
import { useRequestResetCode, useResetPassword } from '../hooks/useRecovery';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../model/schema';

const { CODE_LENGTH, CODE_VALID_SECONDS, RESEND_COOLDOWN_SECONDS } = PASSWORD_RESET_RULE;

/** 서버 오류를 보여 줄 칸 */
const FIELD_BY_ERROR: Record<string, keyof ResetPasswordFormValues | undefined> = {
  [RECOVERY_ERROR.CODE_INVALID]: 'code',
  [RECOVERY_ERROR.CODE_EXPIRED]: 'code',
  [RECOVERY_ERROR.SAME_AS_OLD_PASSWORD]: 'newPassword',
};

export interface ResetPasswordFormProps {
  /** 인증번호를 받은 이메일 */
  email: string;
  onDone: () => void;
  onChangeEmail: () => void;
}

export function ResetPasswordForm({ email, onDone, onChangeEmail }: ResetPasswordFormProps) {
  const { t } = useTranslation('auth');
  const reset = useResetPassword();
  const resend = useRequestResetCode();
  const validity = useCountdown(CODE_VALID_SECONDS);
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: '', newPassword: '', newPasswordConfirm: '' },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await reset.mutateAsync({ email, values });
      onDone();
    } catch (error) {
      const field = isNovaApiError(error) ? FIELD_BY_ERROR[error.code] : undefined;
      if (isNovaApiError(error) && field) {
        if (error.code === RECOVERY_ERROR.CODE_EXPIRED) validity.stop();
        form.setError(field, { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, form.setError)) {
        handleApiError(error);
      }
    }
  });

  const resendCode = async () => {
    try {
      await resend.mutateAsync({ email });
    } catch (error) {
      handleApiError(error);
      return;
    }
    validity.start(CODE_VALID_SECONDS);
    cooldown.start(RESEND_COOLDOWN_SECONDS);
    form.resetField('code');
    toast.success(t('resetPassword.resent'));
  };

  return (
    <FormProvider {...form}>
      <View className="gap-4">
        <Notice title={email} items={[t('resetPassword.sent')]} />
        <FormTextField
          name="code"
          label={t('resetPassword.code')}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          maxLength={CODE_LENGTH}
          placeholder={t('resetPassword.codePlaceholder')}
          required
        />
        <View className="flex-row items-center justify-between gap-2">
          <Text
            className={`flex-1 text-sm ${validity.isRunning ? 'text-muted-foreground' : 'text-danger'}`}
          >
            {validity.isRunning
              ? t('resetPassword.remaining', { time: formatCountdown(validity.remaining) })
              : t('resetPassword.expired')}
          </Text>
          <Button
            variant="outline"
            size="sm"
            disabled={cooldown.isRunning}
            loading={resend.isPending}
            onPress={() => void resendCode()}
          >
            {cooldown.isRunning
              ? t('resetPassword.resendIn', { seconds: cooldown.remaining })
              : t('resetPassword.resend')}
          </Button>
        </View>
        <FormTextField
          name="newPassword"
          kind="password"
          autoComplete="new-password"
          label={t('resetPassword.newPassword')}
          hint={t('resetPassword.passwordHint')}
          required
        />
        <FormTextField
          name="newPasswordConfirm"
          kind="password"
          autoComplete="new-password"
          label={t('resetPassword.newPasswordConfirm')}
          required
        />
        <Text className="text-sm text-muted-foreground">{t('resetPassword.notice')}</Text>
        <Button loading={reset.isPending} onPress={() => void submit()}>
          {t('resetPassword.save')}
        </Button>
        <Button variant="ghost" onPress={onChangeEmail}>
          {t('resetPassword.changeEmail')}
        </Button>
      </View>
    </FormProvider>
  );
}
