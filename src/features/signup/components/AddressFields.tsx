/** 거주지: 시/도(17개 고정)와 구/군(직접 입력) */
import { useTranslation } from 'react-i18next';
import { FormChoiceField } from '@/shared/ui/form';
import { KoreaCityCode } from '../model/codes';
import { SignupTextField } from './SignupTextField';

export function AddressFields() {
  const { t } = useTranslation('auth');
  // 코드 이름(code.*)은 common 네임스페이스에 있다
  const { t: tCommon } = useTranslation();
  return (
    <>
      <FormChoiceField
        name="city"
        label={t('signup.field.city')}
        options={KoreaCityCode.options(tCommon)}
        required
      />
      <SignupTextField
        name="district"
        placeholder={t('signup.placeholder.district')}
        maxLength={50}
        required
      />
    </>
  );
}
