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
  choices: SurveyChoice[];
}

export interface TodaySurvey {
  submitted: boolean;
  /** 다음 설문이 열리는 때. 하루치 설문을 구분하는 값으로도 쓴다 */
  nextOpensAt: string;
  /** 제출했거나 물을 질문이 없으면 빈 목록 */
  questions: SurveyQuestion[];
}

export interface SurveyAnswerRequest {
  questionId: number;
  choiceNo: number;
}

export interface MySurveyAnswer {
  question: SurveyQuestion;
  choiceNo: number;
  surveyDate: string;
}
