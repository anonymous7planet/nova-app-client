/**
 * 라벨 + 입력칸 + 오류 문구 묶음
 *
 * `error` 에는 번역 키(예: 'validation.required') 또는 서버가 보낸 문구를 넣는다.
 * 번역 키면 번역하고, 아니면 그대로 보여 준다.
 *
 * 앱에는 라벨과 입력칸을 잇는 `htmlFor` 가 없다. 화면 낭독기용으로 입력칸에도 `accessibilityLabel` 을 준다.
 *
 * @example
 * <FormField label={t('login.email')} error={errors.email?.message} required>
 *   <Input accessibilityLabel={t('login.email')} />
 * </FormField>
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';

export interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormField({ label, error, required, className, children }: FormFieldProps) {
  const { t, i18n } = useTranslation();
  const message = error && i18n.exists(error) ? t(error) : error;

  return (
    <View className={cn('gap-1.5', className)}>
      <Text className="text-sm font-medium text-foreground">
        {label}
        {required && <Text className="text-danger"> *</Text>}
      </Text>
      {children}
      {message && (
        <Text role="alert" className="text-sm text-danger">
          {message}
        </Text>
      )}
    </View>
  );
}
