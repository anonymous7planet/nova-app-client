/** 회원가입 ⑥ 약관 동의. 필수 2개, 선택 2개 */
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Checkbox } from '@/shared/ui/Checkbox';
import type { SignupFormValues } from '../model/schema';

const AGREEMENTS = [
  { name: 'isTermsAgreed', labelKey: 'signup.agreement.terms', isRequired: true },
  { name: 'isPrivacyAgreed', labelKey: 'signup.agreement.privacy', isRequired: true },
  { name: 'isLocationAgreed', labelKey: 'signup.agreement.location', isRequired: false },
  { name: 'isMarketingAgreed', labelKey: 'signup.agreement.marketing', isRequired: false },
] as const;
const NAMES = AGREEMENTS.map(({ name }) => name);

export function AgreementStep() {
  const { t } = useTranslation('auth');
  const { control, setValue, formState } = useFormContext<SignupFormValues>();
  const values = useWatch({ control, name: NAMES });
  // 같은 문구가 반복되지 않게 첫 번째 오류 하나만 보여 준다
  const error = NAMES.map((name) => formState.errors[name]?.message).find(Boolean);

  const change = (name: (typeof NAMES)[number], checked: boolean) =>
    setValue(name, checked, { shouldValidate: formState.isSubmitted });

  return (
    <View className="rounded-xl border border-border bg-card p-4">
      <View className="border-b border-border pb-1">
        <Checkbox
          label={t('signup.agreement.all')}
          checked={values.every(Boolean)}
          onCheckedChange={(checked) => NAMES.forEach((name) => change(name, checked))}
        />
      </View>
      {AGREEMENTS.map(({ name, labelKey, isRequired }, index) => (
        <Checkbox
          key={name}
          label={`${t(labelKey)} ${t(isRequired ? 'signup.agreement.required' : 'signup.agreement.optional')}`}
          checked={values[index] ?? false}
          onCheckedChange={(checked) => change(name, checked)}
          invalid={!!formState.errors[name]}
        />
      ))}
      {error && (
        <Text role="alert" className="text-sm text-danger">
          {t(error)}
        </Text>
      )}
    </View>
  );
}
