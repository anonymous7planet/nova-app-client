/** 이상형 조건 폼. 모두 선택이고, 비우면 "상관없음" 이다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { KoreaCityCode } from '@/features/signup';
import { YesNoCode } from '@/shared/api/codes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FormChoiceField, FormCodeField, FormTextField } from '@/shared/ui/form';
import { Notice } from '@/shared/ui/Notice';
import { Screen } from '@/shared/ui/Screen';
import { useUpdatePreference } from '../hooks/useAccount';
import {
  AGE_RANGE,
  HEIGHT_RANGE,
  PREFERENCE_CITY_MAX,
  PREFERENCE_CODE_NAMES,
  PREFERENCE_CODES,
  preferenceSchema,
  toPreference,
  toPreferenceForm,
  type PreferenceFormValues,
} from '../model/preference';
import type { Preference } from '../model/types';

/** 서버의 범위 순서 검사는 칸 이름이 아니라 검사 이름으로 온다 */
const FIELD_BY_CHECK: Record<string, string | undefined> = {
  ageOrdered: 'maxAge',
  heightOrdered: 'maxHeight',
};

export interface PreferenceFormProps {
  preference: Preference;
  onSaved: () => void;
}

export function PreferenceForm({ preference, onSaved }: PreferenceFormProps) {
  const { t } = useTranslation('member');
  const { t: tCommon } = useTranslation();
  const update = useUpdatePreference();
  const form = useForm<PreferenceFormValues>({
    resolver: zodResolver(preferenceSchema),
    defaultValues: toPreferenceForm(preference),
  });
  const anyText = t('preference.any');
  const yesNoOptions = [{ value: '', label: anyText }, ...YesNoCode.options(tCommon)];

  const submit = form.handleSubmit(async (values) => {
    try {
      await update.mutateAsync(toPreference(values));
      onSaved();
    } catch (error) {
      const mapField = (field: string) => FIELD_BY_CHECK[field] ?? field;
      if (!applyServerViolations(error, form.setError, { mapField })) handleApiError(error);
    }
  });

  return (
    <FormProvider {...form}>
      <Screen
        footer={
          <>
            <Button
              variant="outline"
              className="flex-1"
              onPress={() => form.reset(toPreferenceForm({}))}
            >
              {t('preference.reset')}
            </Button>
            <Button className="flex-1" loading={update.isPending} onPress={() => void submit()}>
              {tCommon('button.save')}
            </Button>
          </>
        }
      >
        <Notice items={[t('preference.notice'), t('preference.applyNotice')]} />
        <RangeFields min="minAge" max="maxAge" range={AGE_RANGE} />
        <RangeFields min="minHeight" max="maxHeight" range={HEIGHT_RANGE} />
        <FormChoiceField
          name="cities"
          label={t('preference.field.cities', { max: PREFERENCE_CITY_MAX })}
          options={KoreaCityCode.options(tCommon)}
          max={PREFERENCE_CITY_MAX}
          placeholder={anyText}
        />
        {PREFERENCE_CODE_NAMES.map((name) => (
          <FormCodeField
            key={name}
            name={name}
            enumName={PREFERENCE_CODES[name]}
            label={t(`preference.field.${name}`)}
            placeholder={anyText}
          />
        ))}
        {(['smoker', 'drinker', 'hasChildren'] as const).map((name) => (
          <FormChoiceField
            key={name}
            name={name}
            kind="chips"
            label={t(`preference.field.${name}`)}
            options={yesNoOptions}
          />
        ))}
      </Screen>
    </FormProvider>
  );
}

interface RangeFieldsProps {
  min: string;
  max: string;
  range: { min: number; max: number };
}

/** 최소·최대 숫자 칸을 나란히 둔다 */
function RangeFields({ min, max, range }: RangeFieldsProps) {
  const { t } = useTranslation('member');
  return (
    <View className="flex-row gap-3">
      {[min, max].map((name) => (
        <View key={name} className="flex-1">
          <FormTextField
            name={name}
            label={t(`preference.field.${name}`)}
            keyboardType="number-pad"
            maxLength={3}
            placeholder={`${range.min}~${range.max}`}
          />
        </View>
      ))}
    </View>
  );
}
