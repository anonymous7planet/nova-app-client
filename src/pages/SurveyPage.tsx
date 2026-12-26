/** 오늘의 맞선 설문 화면 (`/survey`) */
import { useRouter } from 'expo-router';
import { useModes } from '@/features/account';
import { SurveyForm, useTodaySurvey } from '@/features/survey';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function SurveyPage() {
  const router = useRouter();
  const modes = useModes();
  const survey = useTodaySurvey();
  const close = () => router.dismissTo('/');

  return (
    <Screen>
      <QueryView query={modes}>
        {() =>
          survey.isEnabled ? (
            <QueryView query={survey}>
              {({ questions }) => <SurveyForm questions={questions} onClose={close} />}
            </QueryView>
          ) : (
            <SurveyForm questions={[]} onClose={close} />
          )
        }
      </QueryView>
    </Screen>
  );
}
