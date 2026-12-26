/** 내 설문 답변 화면 (`/survey-answers`) */
import { SurveyAnswerList } from '@/features/survey';
import { ListScreen } from '@/shared/ui/ListScreen';

export default function SurveyAnswersPage() {
  return (
    <ListScreen>
      <SurveyAnswerList />
    </ListScreen>
  );
}
