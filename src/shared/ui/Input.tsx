/**
 * 입력칸. react-hook-form 의 `Controller` 와 함께 쓴다.
 *
 * @example
 * <Controller control={control} name="email" render={({ field: { onChange, ...field } }) => (
 *   <Input {...field} onChangeText={onChange} accessibilityLabel={t('login.email')} />
 * )} />
 */
import type { ComponentRef, Ref } from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import { cn } from '@/shared/utils/cn';

export interface InputProps extends TextInputProps {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  /** 오류 상태 (빨간 테두리) */
  invalid?: boolean;
}

export function Input({ className, invalid = false, ...props }: InputProps) {
  return (
    <TextInput
      className={cn(
        'h-12 rounded-lg border border-input bg-card px-3 text-base leading-5 text-foreground focus:border-primary',
        invalid && 'border-danger focus:border-danger',
        className,
      )}
      {...props}
    />
  );
}
