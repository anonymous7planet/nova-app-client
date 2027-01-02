/** 오늘의 설문: 객관식은 보기 하나를 고르고 주관식은 글을 적는다. 모두 답해야 낼 수 있다 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { ErrorCode } from '@/shared/api/errorCodes';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { EmptyState } from '@/shared/ui/EmptyState';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import { Textarea } from '@/shared/ui/Textarea';
import { toast } from '@/shared/ui/toast/toastStore';
import { useSubmitSurvey } from '../hooks/useSurvey';
import { SURVEY_TEXT_MAX, type SurveyAnswerRequest, type SurveyQuestion } from '../model/types';
import { CategoryBadge } from './CategoryBadge';

export interface SurveyFormProps {
  questions: readonly SurveyQuestion[];
  onClose: () => void;
}

export function SurveyForm({ questions, onClose }: SurveyFormProps) {
  const { t } = useTranslation('member');
  const submit = useSubmitSurvey();
  /** 문항 번호 → 고른 보기 번호 */
  const [choices, setChoices] = useState<Record<number, number>>({});
  /** 문항 번호 → 적은 글 (주관식) */
  const [texts, setTexts] = useState<Record<number, string>>({});
  const answers = questions.flatMap(({ questionId, type }): SurveyAnswerRequest[] => {
    if (type === 'TEXT') {
      const text = texts[questionId]?.trim();
      return text ? [{ questionId, text }] : [];
    }
    const choiceNo = choices[questionId];
    return choiceNo === undefined ? [] : [{ questionId, choiceNo }];
  });

  if (questions.length === 0) {
    return <EmptyState icon="checkmark-done-outline" message={t('survey.empty')} />;
  }

  const confirmAndSubmit = async () => {
    const isConfirmed = await dialog.confirm({
      title: t('survey.confirm.title'),
      message: t('survey.confirm.message'),
      confirmText: t('survey.submit'),
    });
    if (!isConfirmed) return;
    submit.mutate(answers, {
      onSuccess: () => {
        toast.success(t('survey.done'));
        onClose();
      },
      onError: (error) => {
        // 같은 번호라도 보기가 바뀌었을 수 있어 처음부터 다시 고르게 한다
        if (isNovaApiError(error) && error.code === ErrorCode.SURVEY_CHANGED) {
          setChoices({});
          setTexts({});
        }
      },
    });
  };

  return (
    <>
      <Text className="text-sm text-muted-foreground">{t('survey.description')}</Text>
      {questions.map(({ questionId, category, question, type, choices: options }) => (
        <Card key={questionId}>
          <CategoryBadge category={category} />
          <Text className="mb-2 mt-2 text-lg font-semibold text-foreground">{question}</Text>
          {type === 'TEXT' ? (
            <Textarea
              accessibilityLabel={question}
              placeholder={t('survey.textPlaceholder')}
              value={texts[questionId] ?? ''}
              maxLength={SURVEY_TEXT_MAX}
              onChangeText={(value) =>
                setTexts((previous) => ({ ...previous, [questionId]: value }))
              }
            />
          ) : (
            <RadioGroup
              label={question}
              options={options.map(({ choiceNo, text }) => ({
                value: String(choiceNo),
                label: text,
              }))}
              value={choices[questionId] === undefined ? null : String(choices[questionId])}
              onValueChange={(value) =>
                setChoices((previous) => ({ ...previous, [questionId]: Number(value) }))
              }
            />
          )}
        </Card>
      ))}
      <View className="flex-row gap-2">
        <Button variant="outline" className="flex-1" disabled={submit.isPending} onPress={onClose}>
          {t('survey.later')}
        </Button>
        <Button
          className="flex-1"
          disabled={answers.length < questions.length}
          loading={submit.isPending}
          onPress={() => void confirmAndSubmit()}
        >
          {t('survey.submit')}
        </Button>
      </View>
    </>
  );
}
