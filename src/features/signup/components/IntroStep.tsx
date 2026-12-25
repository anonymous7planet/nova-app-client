/** 회원가입 ⑤ 관심사(1~5개)와 자기소개(1~3개) */
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Button } from '@/shared/ui/Button';
import { FormCodeField, FormTextField } from '@/shared/ui/form';
import { HOBBY_RANGE, INTRODUCTION_LIMIT, type SignupFormValues } from '../model/schema';
import { Section } from './Section';

export function IntroStep() {
  const { t } = useTranslation('auth');
  const { control } = useFormContext<SignupFormValues>();
  const hobbies = useWatch({ control, name: 'hobbies' });
  const { fields, append, remove } = useFieldArray({ control, name: 'introductions' });

  return (
    <View className="gap-8">
      <Section title={t('signup.section.hobby')}>
        <FormCodeField
          name="hobbies"
          enumName="hobby"
          kind="chips"
          label={t('signup.hint.hobbies', { count: hobbies.length, max: HOBBY_RANGE.max })}
          max={HOBBY_RANGE.max}
        />
      </Section>
      <Section title={t('signup.section.introduction')}>
        {fields.map((field, index) => {
          const number = index + 1;
          return (
            <View key={field.id} className="gap-3 rounded-xl border border-border bg-card p-4">
              <View className="min-h-10 flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-foreground">
                  {t('signup.introduction.item', { number })}
                </Text>
                {fields.length > INTRODUCTION_LIMIT.min && (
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
      </Section>
    </View>
  );
}
