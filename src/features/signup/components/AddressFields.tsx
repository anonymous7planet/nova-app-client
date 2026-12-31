/** 거주지: 시/도와 그 안의 구/군을 목록에서 고른다. 구/군 목록은 서버에서 받는다 */
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { FormChoiceField } from '@/shared/ui/form';
import { useRegions } from '../hooks/useSignup';
import { KoreaCityCode } from '../model/codes';

export function AddressFields() {
  const { t } = useTranslation('auth');
  // 코드 이름(code.*)은 common 네임스페이스에 있다
  const { t: tCommon } = useTranslation();
  const { setValue } = useFormContext();
  const [city, district] = useWatch({ name: ['city', 'district'] }) as [string, string];
  const regions = useRegions();
  const districts = regions.data?.[city] ?? [];
  // 저장해 둔 값이 목록에 없으면(행정구역 변경 등) 다시 골라 달라고 안내한다
  const isUnknown = !!regions.data && !!city && !!district && !districts.includes(district);

  return (
    <>
      <FormChoiceField
        name="city"
        label={t('signup.field.city')}
        options={KoreaCityCode.options(tCommon)}
        onChange={() => setValue('district', '')}
        required
      />
      <FormChoiceField
        name="district"
        label={t('signup.field.district')}
        options={districts.map((value) => ({ value, label: value }))}
        placeholder={t(
          isUnknown
            ? 'signup.placeholder.districtAgain'
            : city
              ? 'signup.placeholder.district'
              : 'signup.placeholder.cityFirst',
        )}
        required
      />
      {regions.isError && (
        <Button variant="outline" onPress={() => void regions.refetch()}>
          {t('signup.regionsRetry')}
        </Button>
      )}
    </>
  );
}
