/**
 * react-hook-form 과 연결된 선택 칸. `kind` 로 모양을 고른다.
 *
 * - 폼 값이 글자면 하나만, 배열이면 여러 개를 고른다.
 *
 * @example <FormChoiceField name="gender" label="성별" kind="chips" options={options} required />
 */
import { useController } from 'react-hook-form';
import { CheckboxGroup } from '../CheckboxGroup';
import { ChipGroup, type ChipOption } from '../ChipGroup';
import { FormField } from '../FormField';
import { Select } from '../Select';

export interface FormChoiceFieldProps {
  name: string;
  label: string;
  options: readonly ChipOption[];
  /** `checkboxes` 는 여러 개를 고르는 칸에만 쓴다 */
  kind?: 'select' | 'chips' | 'checkboxes';
  required?: boolean;
  placeholder?: string;
  max?: number;
  /** 고른 값을 다시 비우는 방법을 둘지. 여러 개 고르는 선택 상자는 기본으로 둔다 */
  clearable?: boolean;
  onChange?: (value: string[]) => void;
}

export function FormChoiceField({
  name,
  label,
  options,
  kind = 'select',
  required,
  placeholder,
  max,
  clearable,
  onChange,
}: FormChoiceFieldProps) {
  const { field, fieldState } = useController({ name });
  const current = field.value as string | string[];
  const isMultiple = Array.isArray(current);

  const change = (next: string[]) => {
    field.onChange(isMultiple ? next : (next[0] ?? ''));
    onChange?.(next);
  };
  const common = {
    label,
    options,
    value: isMultiple ? current : [current],
    onValueChange: change,
    multiple: isMultiple,
    max,
    clearable,
  };

  return (
    <FormField label={label} error={fieldState.error?.message} required={required}>
      {kind === 'checkboxes' ? (
        <CheckboxGroup {...common} />
      ) : kind === 'chips' ? (
        <ChipGroup {...common} />
      ) : (
        <Select {...common} placeholder={placeholder} invalid={!!fieldState.error} />
      )}
    </FormField>
  );
}
