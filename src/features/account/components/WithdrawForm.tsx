/**
 * 회원 탈퇴 폼: 안내 → 비밀번호 확인 → 마지막 확인 창
 *
 * 안내 문구의 기간(6개월)은 서버 설정(`purge-after`)·개인정보 처리방침과 같아야 한다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { FormTextField } from '@/shared/ui/form';
import { Notice } from '@/shared/ui/Notice';
import { toast } from '@/shared/ui/toast/toastStore';
import { ACCOUNT_ERROR } from '../api/accountApi';
import { useWithdraw } from '../hooks/useAccount';
import { WITHDRAW_REASON_MAX, withdrawSchema, type WithdrawFormValues } from '../model/schema';

const PASSWORD_ERRORS = new Set<string>([
  ACCOUNT_ERROR.CURRENT_PASSWORD_MISMATCH,
  ACCOUNT_ERROR.LOCKED,
]);

export function WithdrawForm() {
  const { t } = useTranslation();
  const withdraw = useWithdraw();
  const form = useForm<WithdrawFormValues>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: { password: '', reason: '' },
  });

  const submit = form.handleSubmit(async (values) => {
    const isConfirmed = await dialog.confirm({
      title: t('account.withdraw.confirmTitle'),
      message: t('account.withdraw.confirmMessage'),
      confirmText: t('account.withdraw.submit'),
    });
    if (!isConfirmed) return;
    try {
      await withdraw.mutateAsync(values);
      // 첫 화면으로는 로그인 상태가 풀리면서 자동으로 간다
      toast.success(t('account.withdraw.done'));
    } catch (error) {
      if (isNovaApiError(error) && PASSWORD_ERRORS.has(error.code)) {
        form.setError('password', { message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, form.setError)) {
        handleApiError(error);
      }
    }
  });

  return (
    <FormProvider {...form}>
      <View className="gap-4">
        <Notice
          tone="warning"
          items={[1, 2, 3, 4].map((number) => t(`account.withdraw.notice${number}`))}
        />
        <FormTextField
          name="password"
          kind="password"
          autoComplete="current-password"
          label={t('account.withdraw.password')}
          required
        />
        <FormTextField
          name="reason"
          kind="textarea"
          label={t('account.withdraw.reason')}
          placeholder={t('account.withdraw.reasonPlaceholder')}
          maxLength={WITHDRAW_REASON_MAX}
        />
        <Button variant="danger" loading={withdraw.isPending} onPress={() => void submit()}>
          {t('account.withdraw.submit')}
        </Button>
      </View>
    </FormProvider>
  );
}
