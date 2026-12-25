/** 고객센터 문의하기 폼 */
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FileAttachments } from '@/shared/ui/FileAttachments';
import { FormChoiceField, FormTextField } from '@/shared/ui/form';
import { FormField } from '@/shared/ui/FormField';
import { Notice } from '@/shared/ui/Notice';
import { toast } from '@/shared/ui/toast/toastStore';
import { useCreateInquiry } from '../hooks/useSupport';
import {
  INQUIRY_CATEGORIES,
  INQUIRY_RULE,
  inquirySchema,
  type InquiryFormValues,
} from '../model/types';

export function InquiryForm({ onSent }: { onSent: () => void }) {
  const { t } = useTranslation('support');
  const create = useCreateInquiry();
  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { category: '', title: '', content: '', files: [] },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await create.mutateAsync(values);
    } catch (error) {
      applyServerViolations(error, form.setError);
      return; // 문구는 공통 처리기가 보여 준다
    }
    toast.success(t('inquiry.sent'));
    onSent();
  });

  return (
    <FormProvider {...form}>
      <View className="gap-5">
        <Notice items={[t('inquiry.notice')]} />
        <FormChoiceField
          name="category"
          label={t('inquiry.categoryLabel')}
          options={INQUIRY_CATEGORIES.map((value) => ({
            value,
            label: t(`inquiry.category.${value}`),
          }))}
          required
        />
        <FormTextField
          name="title"
          label={t('inquiry.titleLabel')}
          maxLength={INQUIRY_RULE.maxTitle}
          required
        />
        <FormTextField
          name="content"
          kind="textarea"
          label={t('inquiry.contentLabel')}
          maxLength={INQUIRY_RULE.maxContent}
          className="h-48"
          required
        />
        <Controller
          control={form.control}
          name="files"
          render={({ field }) => (
            <FormField label={t('inquiry.files')}>
              <FileAttachments
                files={field.value}
                onChange={field.onChange}
                max={INQUIRY_RULE.maxFiles}
              />
            </FormField>
          )}
        />
        <Button loading={create.isPending} onPress={() => void submit()}>
          {t('inquiry.submit')}
        </Button>
      </View>
    </FormProvider>
  );
}
