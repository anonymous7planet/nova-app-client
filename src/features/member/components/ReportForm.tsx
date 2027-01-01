/** 회원 신고 폼. 증거 파일이 꼭 필요하고, 신고는 되돌릴 수 없다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { FileAttachments } from '@/shared/ui/FileAttachments';
import { FormChoiceField, FormTextField } from '@/shared/ui/form';
import { FormField } from '@/shared/ui/FormField';
import { Notice } from '@/shared/ui/Notice';
import { toast } from '@/shared/ui/toast/toastStore';
import { useReportMember } from '../hooks/useMembers';
import {
  isEvidenceFile,
  REPORT_REASONS,
  REPORT_RULE,
  reportSchema,
  type ReportFormValues,
} from '../model/report';

export interface ReportFormProps {
  userUuid: string;
  onDone: () => void;
  /** 이용 제한 규칙 화면 열기 */
  onShowRules: () => void;
}

export function ReportForm({ userUuid, onDone, onShowRules }: ReportFormProps) {
  const { t } = useTranslation('member');
  const report = useReportMember(userUuid);
  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { reasonCode: '', description: '', files: [] },
  });

  const submit = form.handleSubmit(async (values) => {
    const isConfirmed = await dialog.confirm({
      title: t('report.confirmTitle'),
      message: t('report.confirmMessage'),
      confirmText: t('report.submit'),
    });
    if (!isConfirmed) return;
    try {
      await report.mutateAsync(values);
    } catch (error) {
      applyServerViolations(error, form.setError);
      return; // 문구는 공통 처리기가 보여 준다
    }
    toast.success(t('report.done'));
    onDone();
  });

  return (
    <FormProvider {...form}>
      <View className="gap-5">
        <Notice tone="warning" items={[1, 2, 3].map((number) => t(`report.notice${number}`))} />
        <Button variant="ghost" onPress={onShowRules}>
          {t('report.showRules')}
        </Button>
        <FormChoiceField
          name="reasonCode"
          label={t('report.reasonLabel')}
          options={REPORT_REASONS.map((value) => ({ value, label: t(`report.reason.${value}`) }))}
          required
        />
        <FormTextField
          name="description"
          kind="textarea"
          label={t('report.description')}
          hint={t('report.descriptionHint')}
          maxLength={REPORT_RULE.maxDescription}
        />
        <Controller
          control={form.control}
          name="files"
          render={({ field, fieldState }) => (
            <FormField label={t('report.files')} error={fieldState.error?.message} required>
              <FileAttachments
                files={field.value}
                onChange={(files) =>
                  form.setValue('files', files, { shouldValidate: form.formState.isSubmitted })
                }
                max={REPORT_RULE.maxFiles}
                accepts={isEvidenceFile}
              />
            </FormField>
          )}
        />
        <Button variant="danger" loading={report.isPending} onPress={() => void submit()}>
          {t('report.submit')}
        </Button>
      </View>
    </FormProvider>
  );
}
