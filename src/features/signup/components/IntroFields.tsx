/** 관심사(5개까지)와 자기소개(3개까지) 칸 */
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Button } from '@/shared/ui/Button';
import { FormChoiceField, FormCodeField, FormTextField } from '@/shared/ui/form';
import { SPECIALTY_CODES, SPECIALTY_MAX } from '../model/codes';
import { HOBBY_RANGE, INTRODUCTION_LIMIT, type ProfileFormValues } from '../model/schema';
import { useIsRequired } from './requiredFields';

export function HobbyFields() {
  const { t } = useTranslation('auth');
  const isRequired = useIsRequired('hobbies');
  const { control } = useFormContext<Pick<ProfileFormValues, 'hobbies'>>();
  const hobbies = useWatch({ control, name: 'hobbies' });
  return (
    <FormCodeField
      name="hobbies"
      enumName="hobby"
      kind="checkboxes"
      label={t(isRequired ? 'signup.hint.hobbies' : 'signup.hint.hobbiesOptional', {
        count: hobbies.length,
        max: HOBBY_RANGE.max,
      })}
      max={HOBBY_RANGE.max}
    />
  );
}

export function SpecialtyFields() {
  const { t } = useTranslation('auth');
  return (
    <FormChoiceField
      name="specialties"
      kind="checkboxes"
      label={t('signup.field.specialties', { max: SPECIALTY_MAX })}
      options={SPECIALTY_CODES.map((value) => ({ value, label: t(`specialty.${value}`) }))}
      max={SPECIALTY_MAX}
    />
  );
}

export function IntroductionFields() {
  const { t } = useTranslation('auth');
  const { control } = useFormContext<ProfileFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'introductions' });
  const min = useIsRequired('introductions') ? INTRODUCTION_LIMIT.min : 0;
  return (
    <>
      {fields.map((field, index) => {
        const number = index + 1;
        return (
          <View key={field.id} className="gap-3 rounded-xl border border-border bg-card p-4">
            <View className="min-h-10 flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-foreground">
                {t('signup.introduction.item', { number })}
              </Text>
              {fields.length > min && (
                <Button
                  variant="ghost"
                  size="sm"
                  accessibilityLabel={t('signup.introduction.remove', { number })}
                  onPress={() => remove(index)}
                >
                  {t('signup.introduction.removeShort')}
                </Button>
              )}
            </View>
            <FormTextField
              name={`introductions.${index}.title`}
              label={t('signup.field.introductionTitle')}
              placeholder={t('signup.placeholder.introductionTitle')}
              maxLength={INTRODUCTION_LIMIT.title}
              required
            />
            <FormTextField
              name={`introductions.${index}.content`}
              kind="textarea"
              label={t('signup.field.introductionContent')}
              maxLength={INTRODUCTION_LIMIT.content}
              required
            />
          </View>
        );
      })}
      {fields.length < INTRODUCTION_LIMIT.max && (
        <Button variant="outline" onPress={() => append({ title: '', content: '' })}>
          {t('signup.introduction.add', { count: fields.length, max: INTRODUCTION_LIMIT.max })}
        </Button>
      )}
    </>
  );
}
