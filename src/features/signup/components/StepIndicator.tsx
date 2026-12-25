/** 몇 번째 단계인지 막대와 글자로 보여 준다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { SIGNUP_STEPS } from '../model/schema';

export function StepIndicator({ current }: { current: number }) {
  const { t } = useTranslation('auth');
  const total = SIGNUP_STEPS.length;
  return (
    <View className="gap-2">
      <View className="flex-row gap-1">
        {SIGNUP_STEPS.map(({ key }, index) => (
          <View
            key={key}
            className={`h-1.5 flex-1 rounded-full ${index <= current ? 'bg-primary' : 'bg-border'}`}
          />
        ))}
      </View>
      <Text className="text-sm text-muted-foreground">
        {t('signup.stepProgress', { current: current + 1, total })}
      </Text>
      <Text accessibilityRole="header" className="text-2xl font-bold text-foreground">
        {t(`signup.steps.${SIGNUP_STEPS[current]?.key}`)}
      </Text>
    </View>
  );
}
