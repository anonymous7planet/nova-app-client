/**
 * 비밀번호 찾기 ① 이메일 입력 → 인증번호 받기
 *
 * 가입하지 않은 이메일이어도 서버는 같은 성공 응답을 준다 (다른 사람이 가입 여부를 알아낼 수 없게).
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormTextField } from '@/shared/ui/form';
import { RECOVERY_ERROR } from '../api/recoveryApi';
import { useRequestResetCode } from '../hooks/useRecovery';
import { resetCodeRequestSchema, type ResetCodeRequestFormValues } from '../model/schema';

export function ResetCodeRequestForm({ onSent }: { onSent: (email: string) => void }) {
  const { t } = useTranslation('auth');
  const request = useRequestResetCode();
  const form = useForm<ResetCodeRequestFormValues>({
    resolver: zodResolver(resetCodeRequestSchema),
    defaultValues: { email: '' },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await request.mutateAsync(values);
      onSent(values.email.trim());
    } catch (error) {
      if (isNovaApiError(error) && error.code === RECOVERY_ERROR.TOO_MANY_REQUESTS) {
        form.setError('email', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, form.setError)) {
        handleApiError(error);
      }
    }
  });

  return (
    <FormProvider {...form}>
      <View className="gap-4">
        <Text className="text-base leading-6 text-muted-foreground">
          {t('resetPassword.description')}
        </Text>
        <FormTextField
          name="email"
          label={t('resetPassword.email')}
          keyboardType="email-address"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect={false}
          onSubmitEditing={() => void submit()}
          required
        />
        <Button loading={request.isPending} onPress={() => void submit()}>
          {t('resetPassword.submit')}
        </Button>
      </View>
    </FormProvider>
  );
}
