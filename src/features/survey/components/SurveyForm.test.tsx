import { screen, waitFor } from '@testing-library/react-native';
import { reply, replyError } from '@/test/msw/reply';
import { MATCH_MODES, onePage, TODAY_SURVEY } from '@/test/msw/samples';
import { renderWithProviders } from '@/test/render';
import { SurveyAnswerList } from './SurveyAnswerList';
import { SurveyForm } from './SurveyForm';
import type { SurveyQuestion } from '../model/types';

const TODAY = '/api/member/v1/surveys/today';
const onClose = jest.fn();

async function openForm(questions: SurveyQuestion[] = TODAY_SURVEY.questions) {
  reply('get', '/api/member/v1/members/me/modes', MATCH_MODES);
  const { user } = await renderWithProviders(
    <SurveyForm questions={questions} onClose={onClose} />,
  );
  const choose = (name: string) => user.press(screen.getByRole('radio', { name }));
  const submit = async () => {
    await user.press(screen.getByRole('button', { name: '제출하기' }));
    await screen.findByText('제출하면 고칠 수 없습니다.');
    await user.press(screen.getAllByRole('button', { name: '제출하기' }).at(-1)!);
  };
  return { user, choose, submit };
}

describe('SurveyForm', () => {
  beforeEach(() => onClose.mockClear());

  it('모두 답해야 낼 수 있고, 고칠 수 없다고 알린 뒤 보낸다', async () => {
    const sent = reply('post', TODAY, { ...TODAY_SURVEY, submitted: true, questions: [] });
    const { choose, submit } = await openForm();
    await choose('집에서 쉬기');
    expect(screen.getByRole('button', { name: '제출하기' })).toBeDisabled();
    await choose('각자 관리하기');
    await submit();
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(sent[0]?.body).toEqual({
      answers: [
        { questionId: 1, choiceNo: 1 },
        { questionId: 2, choiceNo: 2 },
      ],
    });
  });

  it('답하는 동안 질문이 바뀌었으면 고른 답을 지우고 닫지 않는다', async () => {
    replyError('post', TODAY, 409, { code: 'MEMBER-409-19', message: '질문이 바뀌었습니다.' });
    const { choose, submit } = await openForm();
    await choose('집에서 쉬기');
    await choose('각자 관리하기');
    await submit();
    expect(await screen.findByText('질문이 바뀌었습니다.')).toBeOnTheScreen();
    await waitFor(() =>
      expect(screen.getByRole('radio', { name: '집에서 쉬기' })).not.toBeChecked(),
    );
    expect(onClose).not.toHaveBeenCalled();
  });

  it('주관식은 글을 적어야 낼 수 있고, 앞뒤 공백은 빼고 보낸다', async () => {
    const sent = reply('post', TODAY, { ...TODAY_SURVEY, submitted: true, questions: [] });
    const { user, submit } = await openForm([
      {
        questionId: 3,
        category: 'LIFE',
        question: '어떻게 살고 싶나요?',
        type: 'TEXT',
        choices: [],
      },
    ]);
    const input = screen.getByLabelText('어떻게 살고 싶나요?');
    await user.type(input, '   ');
    expect(screen.getByRole('button', { name: '제출하기' })).toBeDisabled();
    await user.type(input, '조용히  ');
    await submit();
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]?.body).toEqual({ answers: [{ questionId: 3, text: '조용히' }] });
  });

  it('나중에 하기를 누르면 보내지 않고 닫는다', async () => {
    const sent = reply('post', TODAY, null);
    const { user } = await openForm();
    await user.press(screen.getByRole('button', { name: '나중에 하기' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(sent).toHaveLength(0);
  });
});

describe('SurveyAnswerList', () => {
  it('질문과 내가 고른 답만 보여 준다', async () => {
    reply(
      'get',
      '/api/member/v1/surveys/answers',
      onePage([{ question: TODAY_SURVEY.questions[1], choiceNo: 3, surveyDate: '2026-12-24' }]),
    );
    await renderWithProviders(<SurveyAnswerList />);
    expect(await screen.findByText('한 사람이 맡기')).toBeOnTheScreen();
    expect(screen.getByText('돈')).toBeOnTheScreen();
    expect(screen.getByText('2026-12-24')).toBeOnTheScreen();
    expect(screen.queryByText('각자 관리하기')).toBeNull();
  });

  it('주관식은 내가 적은 글을 보여 준다', async () => {
    const question = { ...TODAY_SURVEY.questions[0], type: 'TEXT', choices: [] };
    reply(
      'get',
      '/api/member/v1/surveys/answers',
      onePage([{ question, choiceNo: null, text: '조용히 살고 싶어요', surveyDate: '2026-12-24' }]),
    );
    await renderWithProviders(<SurveyAnswerList />);
    expect(await screen.findByText('조용히 살고 싶어요')).toBeOnTheScreen();
  });
});
