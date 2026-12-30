/** 이상형 묶음 하나를 고치는 폼. 보이는 항목을 모두 골라야 저장한다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { KoreaCityCode } from '@/features/signup';
import { UNKNOWN_CODE, YesNoCode } from '@/shared/api/codes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { useConfirmLeave } from '@/shared/hooks/useConfirmLeave';
import { Button } from '@/shared/ui/Button';
import { FormChoiceField, FormCodeField } from '@/shared/ui/form';
import { Screen } from '@/shared/ui/Screen';
import { usePatchPreference } from '../hooks/useAccount';
import {
  ageRangeOf,
  HEIGHT_RANGE,
  numberOptions,
  PREFERENCE_CITY_MAX,
  PREFERENCE_CODES,
  preferenceFieldsOf,
  preferenceSchema,
  toPreferenceForm,
  toPreferencePatch,
  type PreferenceFormValues,
  type PreferenceGroup,
} from '../model/preference';
import type { Preference, ServiceMode } from '../model/types';

/** 서버의 범위 순서 검사는 칸 이름이 아니라 검사 이름으로 온다 */
const FIELD_BY_CHECK: Record<string, string | undefined> = {
  ageOrdered: 'maxAge',
  heightOrdered: 'maxHeight',
};

/** 앞에 붙은 묶음 이름을 떼고 폼 칸 이름으로 바꾼다. 예: `basic.ageOrdered` → `maxAge` */
function mapField(serverField: string): string {
  const field = serverField.split('.').pop() ?? serverField;
  return FIELD_BY_CHECK[field] ?? field;
}

export interface PreferenceGroupFormProps {
  group: PreferenceGroup;
  preference: Preference;
  service: ServiceMode | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function PreferenceGroupForm({
  group,
  preference,
  service,
  onSaved,
  onCancel,
}: PreferenceGroupFormProps) {
  const { t } = useTranslation();
  const patch = usePatchPreference();
  const form = useForm<PreferenceFormValues>({
    resolver: zodResolver(preferenceSchema(group, service)),
    defaultValues: toPreferenceForm(preference, service),
  });
  const allowLeave = useConfirmLeave(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    try {
      await patch.mutateAsync(toPreferencePatch(group, values, preference, service));
    } catch (error) {
      if (!applyServerViolations(error, form.setError, { mapField })) handleApiError(error);
      return;
    }
    allowLeave();
    onSaved();
  });

  return (
    <FormProvider {...form}>
      <Screen
        footer={
          <>
            <Button variant="outline" className="flex-1" onPress={onCancel}>
              {t('button.cancel')}
            </Button>
            <Button className="flex-1" loading={patch.isPending} onPress={() => void submit()}>
              {t('button.save')}
            </Button>
          </>
        }
      >
        {preferenceFieldsOf(group, service).map((name) => (
          <PreferenceField key={name} name={name} service={service} />
        ))}
      </Screen>
    </FormProvider>
  );
}

function PreferenceField({
  name,
  service,
}: {
  name: keyof Preference;
  service: ServiceMode | null;
}) {
  const { t } = useTranslation('member');
  const { t: tCommon } = useTranslation();
  switch (name) {
    // 최대는 최소 옆에 함께 나온다
    case 'minAge':
      return <RangeFields min="minAge" max="maxAge" unit="age" range={ageRangeOf(service)} />;
    case 'minHeight':
      return <RangeFields min="minHeight" max="maxHeight" unit="height" range={HEIGHT_RANGE} />;
    case 'maxAge':
    case 'maxHeight':
      return null;
    case 'cities':
      return (
        <FormChoiceField
          name="cities"
          label={t('preference.field.cities', { max: PREFERENCE_CITY_MAX })}
          options={KoreaCityCode.options(tCommon)}
          max={PREFERENCE_CITY_MAX}
          clearable={false}
          required
        />
      );
    case 'smoker':
    case 'drinker':
    case 'hasChildren':
      return (
        <FormChoiceField
          name={name}
          kind="chips"
          label={t(`preference.field.${name}`)}
          options={YesNoCode.options(tCommon)}
          required
        />
      );
    default:
      return (
        <FormCodeField
          name={name}
          kind={name === 'hobbies' ? 'checkboxes' : 'select'}
          enumName={PREFERENCE_CODES[name]}
          exclude={UNKNOWN_CODE[PREFERENCE_CODES[name]]}
          label={t(`preference.field.${name}`)}
          clearable={false}
          required
        />
      );
  }
}

interface RangeFieldsProps {
  min: 'minAge' | 'minHeight';
  max: 'maxAge' | 'maxHeight';
  unit: 'age' | 'height';
  range: { min: number; max: number; step?: number };
}

/** 최소·최대 선택 칸을 나란히 둔다. 최대에는 고른 최소 이상만 나온다 */
function RangeFields({ min, max, unit, range }: RangeFieldsProps) {
  const { t } = useTranslation('member');
  const { getValues, setValue } = useFormContext<PreferenceFormValues>();
  const lowest = useWatch<PreferenceFormValues, typeof min>({ name: min });
  const toOptions = (values: number[]) =>
    values.map((value) => ({
      value: String(value),
      label: t(`preference.range.${unit}`, { range: value }),
    }));
  const all = numberOptions(range);
  const clearReversedMax = ([next]: string[]) => {
    const highest = getValues(max);
    if (highest !== '' && +highest < Number(next)) setValue(max, '', { shouldDirty: true });
  };
  return (
    <View className="flex-row gap-3">
      <View className="flex-1">
        <FormChoiceField
          name={min}
          label={t(`preference.field.${min}`)}
          options={toOptions(all)}
          onChange={clearReversedMax}
          required
        />
      </View>
      <View className="flex-1">
        <FormChoiceField
          name={max}
          label={t(`preference.field.${max}`)}
          options={toOptions(all.filter((value) => value >= Number(lowest)))}
          required
        />
      </View>
    </View>
  );
}
