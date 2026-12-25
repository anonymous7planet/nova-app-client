/**
 * react-hook-form 과 연결된 입력칸. `FormProvider` 안에서 이름만 주면 값·오류가 이어진다.
 *
 * @example <FormTextField name="nickname" label="닉네임" hint="2~10자" maxLength={10} required />
 */
import { useController } from 'react-hook-form';
import { Text } from 'react-native';
import { FormField } from '../FormField';
import { Input, type InputProps } from '../Input';
import { PasswordInput } from '../PasswordInput';
import { Textarea } from '../Textarea';

export interface FormTextFieldProps extends Omit<InputProps, 'value' | 'onChange' | 'invalid'> {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  kind?: 'text' | 'password' | 'textarea';
  /** 입력한 글자를 폼에 넣기 전에 바꾼다 (예: 날짜에 `-` 넣기) */
  format?: (text: string) => string;
}

const INPUTS = { text: Input, password: PasswordInput, textarea: Textarea } as const;

export function FormTextField({
  name,
  label,
  hint,
  required,
  kind = 'text',
  format,
  onChangeText,
  ...props
}: FormTextFieldProps) {
  const { field, fieldState } = useController({ name });
  const Component = INPUTS[kind];

  return (
    <FormField label={label} error={fieldState.error?.message} required={required}>
      <Component
        {...props}
        ref={field.ref}
        value={field.value as string}
        onBlur={field.onBlur}
        onChangeText={(text) => {
          const next = format ? format(text) : text;
          field.onChange(next);
          onChangeText?.(next);
        }}
        accessibilityLabel={label}
        invalid={!!fieldState.error}
      />
      {hint && <Text className="text-xs text-muted-foreground">{hint}</Text>}
    </FormField>
  );
}
