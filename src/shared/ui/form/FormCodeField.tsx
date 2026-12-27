/**
 * 서버 코드(`/codes/enums/{이름}`)에서 고르는 칸. 선택 항목과 이름은 서버가 언어에 맞게 준다.
 *
 * @example <FormCodeField name="bodyType" enumName="bodyType" label="체형" required />
 */
import { useTranslation } from 'react-i18next';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { Button } from '../Button';
import { FormField } from '../FormField';
import { FormChoiceField, type FormChoiceFieldProps } from './FormChoiceField';

export interface FormCodeFieldProps extends Omit<FormChoiceFieldProps, 'options'> {
  enumName: string;
  /** 선택지에서 뺄 코드 */
  exclude?: string;
}

export function FormCodeField({ enumName, exclude, ...props }: FormCodeFieldProps) {
  const { t } = useTranslation();
  const { options, isError, refetch } = useEnumCodes(enumName);

  // 목록이 없으면 고를 수 없으므로 그 자리에서 다시 받을 수 있게 한다
  if (isError && options.length === 0) {
    return (
      <FormField label={props.label} required={props.required}>
        <Button variant="outline" onPress={() => void refetch()}>
          {t('button.retry')}
        </Button>
      </FormField>
    );
  }
  return <FormChoiceField {...props} options={options.filter(({ value }) => value !== exclude)} />;
}
