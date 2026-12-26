/** 내 설문 답변 (최근에 답한 것부터). 나만 볼 수 있고 고치거나 지울 수 없다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Icon } from '@/shared/ui/Icon';
import { PagedList } from '@/shared/ui/PagedList';
import { useMySurveyAnswers } from '../hooks/useSurvey';
import type { MySurveyAnswer } from '../model/types';
import { CategoryBadge } from './CategoryBadge';

export function SurveyAnswerList() {
  const { t } = useTranslation('member');
  return (
    <PagedList
      query={useMySurveyAnswers()}
      keyOf={({ question }) => question.questionId}
      renderRow={(answer) => <AnswerRow answer={answer} />}
      empty={<EmptyState icon="chatbubbles-outline" message={t('survey.noAnswers')} />}
    />
  );
}

function AnswerRow({ answer: { question, choiceNo, surveyDate } }: { answer: MySurveyAnswer }) {
  const format = useFormatter();
  const chosen = question.choices.find((choice) => choice.choiceNo === choiceNo);
  return (
    <View className="gap-2 border-b border-border px-4 py-4">
      <View className="flex-row items-center gap-2">
        <CategoryBadge category={question.category} />
        <Text className="text-xs text-muted-foreground">{format.date(surveyDate)}</Text>
      </View>
      <Text className="text-base font-medium text-foreground">{question.question}</Text>
      {chosen && (
        <View className="flex-row items-center gap-1.5">
          <Icon name="checkmark-circle" size={18} className="text-primary" />
          <Text className="flex-1 text-base text-foreground">{chosen.text}</Text>
        </View>
      )}
    </View>
  );
}
