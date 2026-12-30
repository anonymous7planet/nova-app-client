/** 영구 반려 이의 폼. 이의는 한 번만 낼 수 있고, 기간이 지났는지는 서버가 판단한다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { FormTextField } from '@/shared/ui/form';
import { toast } from '@/shared/ui/toast/toastStore';
import { APPEAL_MAX, appealSchema, type AppealFormValues } from '../model/schema';

export interface AppealFormProps {
  /** 이의를 보낸다 (가입 심사·소개팅 심사가 같은 폼을 쓴다) */
  send: (content: string) => Promise<unknown>;
  isSending: boolean;
}

export function AppealForm({ send, isSending }: AppealFormProps) {
  const { t } = useTranslation('member');
  const form = useForm<AppealFormValues>({
    resolver: zodResolver(appealSchema),
    defaultValues: { content: '' },
  });

  const submit = form.handleSubmit(async ({ content }) => {
    try {
      await send(content);
      toast.success(t('approval.appeal.sent'));
    } catch (error) {
      if (!applyServerViolations(error, form.setError)) handleApiError(error);
    }
  });

  return (
    <FormProvider {...form}>
      <Card title={t('approval.appeal.title')}>
        <FormTextField
          name="content"
          kind="textarea"
          label={t('approval.appeal.content')}
          hint={t('approval.appeal.hint')}
          maxLength={APPEAL_MAX}
          required
        />
        <Button loading={isSending} onPress={() => void submit()}>
          {t('approval.appeal.submit')}
        </Button>
      </Card>
    </FormProvider>
  );
}
