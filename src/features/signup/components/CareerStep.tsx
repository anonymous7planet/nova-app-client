/** 회원가입 ③ 학력·직업: 학력과 학교(선택), 직업, 소득 */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Section } from './Section';
import { SignupCodeField } from './SignupCodeField';
import { SignupTextField } from './SignupTextField';

const SCHOOLS = ['university', 'major', 'highSchool', 'middleSchool', 'elementarySchool'] as const;

export function CareerStep() {
  const { t } = useTranslation('auth');
  return (
    <View className="gap-8">
      <Section title={t('signup.section.education')}>
        <SignupCodeField name="educationLevel" />
        {SCHOOLS.map((name) => (
          <SignupTextField key={name} name={name} maxLength={100} />
        ))}
      </Section>
      <Section title={t('signup.section.job')}>
        <SignupCodeField name="jobCategory" />
        <SignupTextField name="jobDetail" maxLength={100} required />
        <SignupCodeField name="incomeRange" />
      </Section>
    </View>
  );
}
