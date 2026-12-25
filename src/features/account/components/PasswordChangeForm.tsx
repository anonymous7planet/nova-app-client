/** 비밀번호 변경 폼. 이 기기는 새 토큰을 받아 로그인이 이어지고, 다른 기기는 로그아웃된다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormTextField } from '@/shared/ui/form';
import { Notice } from '@/shared/ui/Notice';
import { ACCOUNT_ERROR } from '../api/accountApi';
import { useChangePassword } from '../hooks/useAccount';
import { passwordChangeSchema, type PasswordChangeFormValues } from '../model/schema';

const FIELD_BY_ERROR: Record<string, keyof PasswordChangeFormValues | undefined> = {
  [ACCOUNT_ERROR.CURRENT_PASSWORD_MISMATCH]: 'currentPassword',
  [ACCOUNT_ERROR.LOCKED]: 'currentPassword',
  [ACCOUNT_ERROR.SAME_AS_OLD_PASSWORD]: 'newPassword',
};

export function PasswordChangeForm({ onChanged }: { onChanged: () => void }) {
  const { t } = useTranslation();
  const change = useChangePassword();
  const form = useForm<PasswordChangeFormValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '', newPasswordConfirm: '' },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await change.mutateAsync(values);
      onChanged();
    } catch (error) {
      const field = isNovaApiError(error) ? FIELD_BY_ERROR[error.code] : undefined;
      if (isNovaApiError(error) && field) {
        form.setError(field, { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, form.setError)) {
        handleApiError(error);
      }
    }
  });

  return (
    <FormProvider {...form}>
      <View className="gap-4">
        <Notice items={[t('account.password.notice')]} />
        <FormTextField
          name="currentPassword"
          kind="password"
          autoComplete="current-password"
          label={t('account.password.currentPassword')}
          required
        />
        <FormTextField
          name="newPassword"
          kind="password"
          autoComplete="new-password"
          label={t('account.password.newPassword')}
          hint={t('account.password.hint')}
          required
        />
        <FormTextField
          name="newPasswordConfirm"
          kind="password"
          autoComplete="new-password"
          label={t('account.password.newPasswordConfirm')}
          required
        />
        <Button loading={change.isPending} onPress={() => void submit()}>
          {t('account.password.submit')}
        </Button>
      </View>
    </FormProvider>
  );
}
