/** 맞선 설문 (nova-api `SurveyDto`) */

export interface SurveyChoice {
  /** 1부터 */
  choiceNo: number;
  text: string;
}

export interface SurveyQuestion {
  questionId: number;
  /** 분류 코드. 이름은 번역 `member:survey.category` 에 있다 */
  category: string;
  question: string;
  /** `TEXT` 는 주관식이고 보기가 없다 */
  type?: 'CHOICE' | 'TEXT';
  choices: SurveyChoice[];
}

export interface TodaySurvey {
  submitted: boolean;
  /** 다음 설문이 열리는 때. 하루치 설문을 구분하는 값으로도 쓴다 */
  nextOpensAt: string;
  /** 제출했거나 물을 질문이 없으면 빈 목록 */
  questions: SurveyQuestion[];
}

/** 객관식은 `choiceNo`, 주관식은 `text` 를 보낸다 */
export type SurveyAnswerRequest =
  { questionId: number; choiceNo: number } | { questionId: number; text: string };

/** 주관식 답의 최대 글자 수 */
export const SURVEY_TEXT_MAX = 200;

export interface MySurveyAnswer {
  question: SurveyQuestion;
  /** 주관식이면 null */
  choiceNo: number | null;
  /** 주관식에 적은 글 */
  text?: string | null;
  surveyDate: string;
}
