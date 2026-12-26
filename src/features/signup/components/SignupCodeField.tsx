import { useTranslation } from 'react-i18next';
import { FormCodeField } from '@/shared/ui/form';
import { useIsRequired } from './requiredFields';

/** 서버 코드에서 고르는 칸. 폼 이름과 서버 코드 이름이 같다 (예: bodyType) */
export function SignupCodeField({ name }: { name: string }) {
  const { t } = useTranslation('auth');
  return (
    <FormCodeField
      name={name}
      enumName={name}
      label={t(`signup.field.${name}`)}
      required={useIsRequired(name)}
    />
  );
}
