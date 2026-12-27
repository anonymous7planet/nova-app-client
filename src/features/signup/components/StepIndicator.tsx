/** 몇 번째 단계인지 막대와 글자로 보여 준다. 한 단계뿐이면 보여 주지 않는다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import type { SignupStepKey } from '../model/schema';

interface StepIndicatorProps {
  steps: readonly { key: SignupStepKey }[];
  current: number;
}

export function StepIndicator({ steps, current }: StepIndicatorProps) {
  const { t } = useTranslation('auth');
  const total = steps.length;
  if (total < 2) return null;
  return (
    <View className="gap-2">
      <View className="flex-row gap-1">
        {steps.map(({ key }, index) => (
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
        {t(`signup.steps.${steps[current]?.key}`)}
      </Text>
    </View>
  );
}
