/** 프로필 수정 화면의 입력칸 묶음. 회원가입 단계와 같은 칸을 한 화면에 모은다 */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { AddressFields } from './AddressFields';
import { BasicStep } from './BasicStep';
import { CareerStep } from './CareerStep';
import { IntroStep } from './IntroStep';
import { LifeStep } from './LifeStep';
import { Section } from './Section';

export function ProfileFields() {
  const { t } = useTranslation('auth');
  return (
    <View className="gap-8">
      <BasicStep isEditing />
      <Section title={t('signup.section.address')}>
        <AddressFields />
      </Section>
      <CareerStep />
      <LifeStep />
      <IntroStep />
    </View>
  );
}
