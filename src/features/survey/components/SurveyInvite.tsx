/**
 * 홈의 설문 안내 카드. 답할 질문이 있을 때만 보인다.
 *
 * 새 설문은 화면을 한 번 바로 열어 준다. 답하지 않고 닫으면 이 카드로 다시 열 수 있다.
 */
import { useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/shared/ui/Icon';
import { useTodaySurvey } from '../hooks/useSurvey';

/** 이미 열어 준 설문의 `nextOpensAt`. 앱을 다시 켜면 처음부터 */
let openedSurvey: string | null = null;

export function SurveyInvite({ onOpen }: { onOpen: () => void }) {
  const { t } = useTranslation('member');
  const isFocused = useIsFocused();
  const { data, isEnabled } = useTodaySurvey();
  // 맞선을 끄면 전에 받아 둔 설문이 남아 있어도 보여 주지 않는다
  const survey = isEnabled && data && data.questions.length > 0 ? data.nextOpensAt : null;

  const openOnce = useEffectEvent((nextOpensAt: string) => {
    if (openedSurvey === nextOpensAt) return;
    openedSurvey = nextOpensAt;
    onOpen();
  });
  useEffect(() => {
    // 다른 화면 위에 끼어들지 않게 홈이 보일 때만 연다
    if (survey && isFocused) openOnce(survey);
  }, [survey, isFocused]);

  if (!data || !survey) return null;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onOpen}
      className="flex-row items-center gap-3 rounded-2xl bg-primary/10 p-4 active:opacity-70"
    >
      <Icon name="chatbubbles-outline" size={24} className="text-primary" />
      <View className="flex-1 gap-0.5">
        <Text className="text-base font-semibold text-foreground">{t('survey.title')}</Text>
        <Text className="text-sm text-muted-foreground">
          {t('survey.invite', { count: data.questions.length })}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} className="text-muted-foreground" />
    </Pressable>
  );
}
