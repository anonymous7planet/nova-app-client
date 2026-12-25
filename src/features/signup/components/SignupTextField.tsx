import { useTranslation } from 'react-i18next';
import { FormTextField, type FormTextFieldProps } from '@/shared/ui/form';

/** 가입·프로필 입력칸. 이름표는 `auth:signup.field.{name}` 번역을 쓴다 */
export function SignupTextField(props: Omit<FormTextFieldProps, 'label'>) {
  const { t } = useTranslation('auth');
  return <FormTextField {...props} label={t(`signup.field.${props.name}`)} />;
}
