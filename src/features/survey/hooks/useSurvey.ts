import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useModes } from '@/features/account';
import { surveyApi } from '../api/surveyApi';

const TODAY_KEY = ['survey', 'today'] as const;
const ANSWERS_KEY = ['survey', 'answers'] as const;

/** 오늘의 설문. 맞선을 켜 둔 회원이 아니면 서버가 403 을 주므로 부르지 않는다 */
export function useTodaySurvey() {
  const { data: modes } = useModes();
  return useQuery({
    queryKey: TODAY_KEY,
    queryFn: surveyApi.today,
    enabled: modes?.datingEnabled === true && modes.serviceMode === 'MATCH',
    // 홈 화면의 부가 기능이라 실패해도 오류창을 띄우지 않는다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useSubmitSurvey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: surveyApi.submit,
    onSuccess: (today) => {
      queryClient.setQueryData(TODAY_KEY, today);
      return queryClient.invalidateQueries({ queryKey: ANSWERS_KEY });
    },
    // 이미 냈거나 질문이 바뀌었을 수 있다
    onError: () => queryClient.invalidateQueries({ queryKey: TODAY_KEY }),
  });
}

export function useMySurveyAnswers() {
  return useInfiniteQuery({
    queryKey: ANSWERS_KEY,
    queryFn: ({ pageParam }) => surveyApi.answers(pageParam),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.hasNext ? last.page + 1 : undefined),
  });
}
