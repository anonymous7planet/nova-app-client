import { screen, waitFor } from '@testing-library/react-native';
import { pickImages } from '@/shared/files';
import { reply, replyError } from '@/test/msw/reply';
import { renderWithProviders } from '@/test/render';
import { ReportForm } from './ReportForm';

jest.mock('@/shared/files', () => ({
  ...jest.requireActual<object>('@/shared/files'),
  pickImages: jest.fn(),
}));

const picked = (name: string, size = 3) => ({
  uri: `file:///${name}`,
  name,
  type: 'image/jpeg',
  size,
  file: new File(['abc'], name, { type: 'image/jpeg' }),
});
const submitButton = () => screen.getByRole('button', { name: '신고하기' });

async function openForm(...files: ReturnType<typeof picked>[]) {
  jest.mocked(pickImages).mockResolvedValue(files);
  const onDone = jest.fn();
  const onShowRules = jest.fn();
  const { user } = await renderWithProviders(
    <ReportForm userUuid="uuid-jiwoo" onDone={onDone} onShowRules={onShowRules} />,
  );
  const choose = async (reason: string) => {
    await user.press(screen.getByRole('button', { name: '신고 사유' }));
    await user.press(await screen.findByRole('radio', { name: reason }));
  };
  const attach = () => user.press(screen.getByRole('button', { name: '사진 추가' }));
  return { user, onDone, onShowRules, choose, attach };
}

describe('ReportForm', () => {
  it('이용 제한 규칙을 열 수 있다', async () => {
    const { user, onShowRules } = await openForm();
    await user.press(screen.getByRole('button', { name: '이용 제한 규칙 보기' }));
    expect(onShowRules).toHaveBeenCalled();
  });

  it('사유와 증거가 없으면 보내지 않고, 기타는 내용도 받는다', async () => {
    const sent = reply('post', '/api/member/v1/reports', null);
    const { user, choose } = await openForm();
    await user.press(submitButton());
    expect(await screen.findByText('항목을 선택해 주세요.')).toBeOnTheScreen();
    expect(screen.getByText('증거 파일을 1개 이상 올려 주세요.')).toBeOnTheScreen();
    await choose('기타');
    await user.press(submitButton());
    expect(sent).toHaveLength(0);
  });

  it('확인 창에서 승인해야 증거와 함께 보낸다', async () => {
    const sent = reply('post', '/api/member/v1/reports', null);
    const { user, onDone, choose, attach } = await openForm(picked('a.jpg'), picked('b.jpg'));
    await choose('협박');
    await attach();
    await user.press(submitButton());
    expect(await screen.findByText('신고할까요?')).toBeOnTheScreen();
    expect(sent).toHaveLength(0);

    await user.press(screen.getAllByRole('button', { name: '신고하기' }).at(-1)!);
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const form = sent[0]?.body as FormData;
    expect(form.get('reportedUserUuid')).toBe('uuid-jiwoo');
    expect(form.get('reasonCode')).toBe('THREAT');
    expect(form.getAll('files')).toHaveLength(2);
  });

  it.each([
    ['금전 요구·사기', 'MONEY_SCAM'],
    ['영업·종교 권유', 'SOLICITATION'],
  ])('%s 사유로 신고한다', async (label, code) => {
    const sent = reply('post', '/api/member/v1/reports', null);
    const { user, onDone, choose, attach } = await openForm(picked('a.jpg'));
    await choose(label);
    await attach();
    await user.press(submitButton());
    await screen.findByText('신고할까요?');
    await user.press(screen.getAllByRole('button', { name: '신고하기' }).at(-1)!);
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const form = sent[0]?.body as FormData;
    expect(form.get('reasonCode')).toBe(code);
  });

  it('10MB가 넘거나 받지 않는 형식이면 목록에 넣지 않는다', async () => {
    const { attach } = await openForm(picked('big.jpg', 11 * 1024 * 1024), picked('run.exe'));
    await attach();
    expect(await screen.findByText('올릴 수 없는 파일 형식입니다.')).toBeOnTheScreen();
    expect(screen.queryByText('big.jpg')).toBeNull();
    expect(screen.queryByText('run.exe')).toBeNull();
  });

  it('서버가 거절하면 문구를 보여 주고 화면에 남는다', async () => {
    replyError('post', '/api/member/v1/reports', 409, {
      code: 'MEMBER-409-02',
      message: '이미 신고한 회원입니다.',
    });
    const { user, onDone, choose, attach } = await openForm(picked('a.jpg'));
    await choose('협박');
    await attach();
    await user.press(submitButton());
    await screen.findByText('신고할까요?');
    await user.press(screen.getAllByRole('button', { name: '신고하기' }).at(-1)!);
    expect(await screen.findByText('이미 신고한 회원입니다.')).toBeOnTheScreen();
    expect(onDone).not.toHaveBeenCalled();
  });
});
