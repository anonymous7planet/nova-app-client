import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import type { MySurveyAnswer, SurveyAnswerRequest, TodaySurvey } from '../model/types';

const SURVEYS = '/api/member/v1/surveys';
const PAGE_SIZE = 20;

export const surveyApi = {
  today: () => http.get<TodaySurvey>(`${SURVEYS}/today`),
  submit: (answers: SurveyAnswerRequest[]) =>
    http.post<TodaySurvey>(`${SURVEYS}/today`, { answers }),
  answers: (page: number) =>
    http.get<NovaPagingResponse<MySurveyAnswer>>(`${SURVEYS}/answers`, {
      params: { page, size: PAGE_SIZE },
    }),
};
