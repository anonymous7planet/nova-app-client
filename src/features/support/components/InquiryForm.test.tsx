import { screen, waitFor } from '@testing-library/react-native';
import { reply, replyError } from '@/test/msw/reply';
import { renderWithProviders } from '@/test/render';
import { InquiryForm } from './InquiryForm';

const INQUIRIES = '/api/member/v1/inquiries';

async function openForm() {
  const onSent = jest.fn();
  const { user } = await renderWithProviders(<InquiryForm onSent={onSent} />);
  const submit = () => user.press(screen.getByRole('button', { name: '보내기' }));
  const fill = async () => {
    await user.press(screen.getByRole('button', { name: '문의 종류' }));
    await user.press(await screen.findByRole('radio', { name: '오류' }));
    await user.type(screen.getByLabelText('제목'), '사진이 안 올라가요');
    await user.type(screen.getByLabelText('내용'), '오류가 납니다.');
  };
  return { onSent, submit, fill };
}

describe('InquiryForm', () => {
  it('빈 칸이 있으면 보내지 않는다', async () => {
    const sent = reply('post', INQUIRIES, null);
    const { submit } = await openForm();
    await submit();
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(2);
    expect(sent).toHaveLength(0);
  });

  it('첨부 파일 없이도 보낼 수 있다', async () => {
    const sent = reply('post', INQUIRIES, null);
    const { onSent, submit, fill } = await openForm();
    await fill();
    await submit();
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    const form = sent[0]?.body as FormData;
    expect(Object.fromEntries(form)).toEqual({
      category: 'ERROR',
      title: '사진이 안 올라가요',
      content: '오류가 납니다.',
    });
  });

  it('하루 한도를 넘으면 서버 문구를 보여 주고 화면에 남는다', async () => {
    replyError('post', INQUIRIES, 429, {
      code: 'MEMBER-429-01',
      message: '문의는 하루에 5개까지 보낼 수 있습니다.',
    });
    const { onSent, submit, fill } = await openForm();
    await fill();
    await submit();
    expect(await screen.findByText('문의는 하루에 5개까지 보낼 수 있습니다.')).toBeOnTheScreen();
    expect(onSent).not.toHaveBeenCalled();
  });
});
