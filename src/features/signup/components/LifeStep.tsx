/**
 * 회원가입 ④ 생활·가족: 종교, 흡연, 음주, 결혼 여부, 자녀, 결혼 계획, 형제 관계
 *
 * 흡연·음주를 "아니오" 로 고르면 상세 칸을 숨긴다. 남아 있는 값은 `toProfileRequest` 가 보내지 않는다.
 */
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { fromYesNo, YesNoCode } from '@/shared/api/codes';
import { FormChoiceField } from '@/shared/ui/form';
import { useIsRequired } from './requiredFields';
import { Section } from './Section';
import { SignupCodeField } from './SignupCodeField';
import { SignupTextField } from './SignupTextField';

export function LifeStep() {
  const { t } = useTranslation('auth');
  return (
    <View className="gap-8">
      <Section title={t('signup.section.lifestyle')}>
        <LifestyleFields />
      </Section>
      <Section title={t('signup.section.family')}>
        <FamilyFields />
      </Section>
    </View>
  );
}

export function LifestyleFields() {
  const { t } = useTranslation('auth');
  const isSmoker = fromYesNo(useWatch({ name: 'isSmoker' }) as string);
  const isDrinker = fromYesNo(useWatch({ name: 'isDrinker' }) as string);
  return (
    <>
      <SignupCodeField name="religion" />
      <YesNoField name="isSmoker" />
      {isSmoker && (
        <>
          <SignupTextField name="smokingAmount" keyboardType="number-pad" maxLength={3} />
          <SignupTextField
            name="smokeType"
            placeholder={t('signup.placeholder.smokeType')}
            maxLength={50}
          />
        </>
      )}
      <YesNoField name="isDrinker" />
      {isDrinker && (
        <>
          <SignupTextField name="drinkingAmount" keyboardType="decimal-pad" maxLength={4} />
          <SignupTextField
            name="drinkingType"
            placeholder={t('signup.placeholder.drinkingType')}
            maxLength={50}
          />
        </>
      )}
    </>
  );
}

export function FamilyFields() {
  return (
    <>
      <SignupCodeField name="maritalStatus" />
      <YesNoField name="hasChildren" />
      <SignupCodeField name="marriagePlan" />
      <SignupCodeField name="siblingOrder" />
    </>
  );
}

function YesNoField({ name }: { name: string }) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  return (
    <FormChoiceField
      name={name}
      kind="chips"
      label={t(`signup.field.${name}`)}
      options={YesNoCode.options(tCommon)}
      required={useIsRequired(name)}
    />
  );
}
