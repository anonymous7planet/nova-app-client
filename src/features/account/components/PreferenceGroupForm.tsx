/** 이상형 묶음 하나를 고치는 폼. 모두 선택이고, 비우면 "상관없음" 이다 */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { KoreaCityCode } from '@/features/signup';
import { UNKNOWN_CODE, YesNoCode } from '@/shared/api/codes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { useConfirmLeave } from '@/shared/hooks/useConfirmLeave';
import { Button } from '@/shared/ui/Button';
import { FormChoiceField, FormCodeField, FormTextField } from '@/shared/ui/form';
import { Screen } from '@/shared/ui/Screen';
import { usePatchPreference } from '../hooks/useAccount';
import {
  AGE_RANGE,
  HEIGHT_RANGE,
  PREFERENCE_CITY_MAX,
  PREFERENCE_CODES,
  preferenceFieldsOf,
  preferenceSchema,
  toPreferenceForm,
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
}

export function PreferenceGroupForm({
  group,
  preference,
  service,
  onSaved,
}: PreferenceGroupFormProps) {
  const { t } = useTranslation();
  const patch = usePatchPreference();
  const form = useForm<PreferenceFormValues>({
    resolver: zodResolver(preferenceSchema),
    defaultValues: toPreferenceForm(preference),
  });
  const allowLeave = useConfirmLeave(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    try {
      await patch.mutateAsync({ group, values });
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
          <Button className="flex-1" loading={patch.isPending} onPress={() => void submit()}>
            {t('button.save')}
          </Button>
        }
      >
        {preferenceFieldsOf(group, service).map((name) => (
          <PreferenceField key={name} name={name} />
        ))}
      </Screen>
    </FormProvider>
  );
}

function PreferenceField({ name }: { name: keyof Preference }) {
  const { t } = useTranslation('member');
  const { t: tCommon } = useTranslation();
  const anyText = t('preference.any');
  switch (name) {
    // 최대는 최소 옆에 함께 나온다
    case 'minAge':
      return <RangeFields min="minAge" max="maxAge" range={AGE_RANGE} />;
    case 'minHeight':
      return <RangeFields min="minHeight" max="maxHeight" range={HEIGHT_RANGE} />;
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
          placeholder={anyText}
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
          options={[{ value: '', label: anyText }, ...YesNoCode.options(tCommon)]}
        />
      );
    default:
      return (
        <FormCodeField
          name={name}
          enumName={PREFERENCE_CODES[name]}
          exclude={UNKNOWN_CODE[PREFERENCE_CODES[name]]}
          label={t(`preference.field.${name}`)}
          placeholder={anyText}
        />
      );
  }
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
