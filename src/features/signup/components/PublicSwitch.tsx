/** 다른 회원에게 보여 줄지 켜고 끄는 칸. 이름표는 `auth:signup.field.{name}` 번역을 쓴다 */
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { SwitchRow } from '@/shared/ui/SwitchRow';

export function PublicSwitch({ name }: { name: 'companyPublic' | 'schoolPublic' }) {
  const { t } = useTranslation('auth');
  const { field } = useController({ name });
  return (
    <SwitchRow
      label={t(`signup.field.${name}`)}
      value={!!field.value}
      onValueChange={field.onChange}
    />
  );
}
