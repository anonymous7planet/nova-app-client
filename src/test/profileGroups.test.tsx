/** 프로필·이상형을 묶음별로 고치는 흐름 */
import { act, fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { tokenInfo } from './msw/fixtures';
import { reply, replyError } from './msw/reply';
import { DATE_MODES, EMPTY_PREFERENCE, MY_INFO, NEW_MEMBER_MODES } from './msw/samples';
import { renderApp } from './renderApp';

const ME = '/api/member/v1/members/me';

async function openApp(url: string) {
  useAuthStore.setState({
    user: { email: 'user@nova.com', name: '홍길동', gender: 'M' },
    status: 'checking',
  });
  tokenStore.setTokens(tokenInfo('saved'));
  await renderApp(url);
  return userEvent.setup();
}
const row = (name: RegExp) => screen.findByRole('button', { name });
const save = () => screen.getByRole('button', { name: '저장' });

describe('프로필 묶음', () => {
  it('묶음 하나만 저장하고 목록에서 바뀐 값을 보여 준다', async () => {
    const sent = reply('patch', `${ME}/profile`, { ...MY_INFO, jobDetail: '의사' });
    const user = await openApp('/profile-edit');
    await user.press(await row(/직업.*개발자/));
    const input = await screen.findByLabelText('상세 직업·직장');
    await user.clear(input);
    await user.type(input, '의사');
    await user.press(save());
    // 저장했으니 나갈지 묻지 않는다
    expect(await row(/직업.*의사/)).toBeOnTheScreen();
    expect(screen).toHavePathname('/profile-edit');
    expect(screen.queryByText('저장하지 않고 나갈까요?')).toBeNull();
    expect(sent[0]?.body).toEqual({
      job: {
        jobCategory: 'OFFICE',
        jobDetail: '의사',
        companyName: null,
        companyPublic: 'N',
        incomeRange: 'PRIVATE',
      },
    });
  });

  it('소개팅 회원은 연 소득을 따로 고치고, 직업이 비어 있어도 저장된다', async () => {
    reply('get', ME, { ...MY_INFO, jobCategory: null, jobDetail: null });
    const sent = reply('patch', `${ME}/profile`, MY_INFO);
    const user = await openApp('/profile-edit');
    await user.press(await row(/연 소득/));
    // 상단 제목도 "연 소득" 이라 글자가 아니라 입력칸을 찾는다
    await screen.findByLabelText(/연 소득/);
    expect(screen.queryByLabelText('상세 직업·직장')).toBeNull();
    await user.press(await screen.findByRole('button', { name: '저장' }));
    await waitFor(() =>
      expect(sent[0]?.body).toEqual({
        job: {
          jobCategory: null,
          jobDetail: null,
          companyName: null,
          companyPublic: 'N',
          incomeRange: 'PRIVATE',
        },
      }),
    );
  });

  it('고치고 저장하지 않은 채 나가면 한 번 묻는다', async () => {
    const user = await openApp('/profile-edit');
    await user.press(await row(/직업/));
    await user.type(await screen.findByLabelText('상세 직업·직장'), '!');
    await act(() => router.back());
    // 아래쪽 [취소]와 확인창의 [취소]가 함께 있어 뒤에 뜬 확인창 것을 누른다
    await screen.findByText('저장하지 않고 나갈까요?');
    await user.press(screen.getAllByRole('button', { name: '취소' }).at(-1)!);
    expect(screen).toHavePathname('/profile-edit/job');
    await act(() => router.back());
    await user.press(await screen.findByRole('button', { name: '나가기' }));
    await waitFor(() => expect(screen).toHavePathname('/profile-edit'));
  });

  it('남은 필수 항목 수를 묶음과 내 정보에 보여 준다', async () => {
    reply('get', `${ME}/modes`, {
      ...DATE_MODES,
      requirements: [{ serviceMode: 'DATE', missingItems: ['PHOTO', 'JOB', 'SMOKING'] }],
    });
    const user = await openApp('/me');
    await user.press(await screen.findByRole('button', { name: '내 프로필, 2개 남음' }));
    expect(await screen.findByText(/소개팅에 필요한 항목이 2개 남았어요/)).toBeOnTheScreen();
    expect(await row(/생활 습관.*1개 남음/)).toBeOnTheScreen();
  });

  it('켜려다 막힌 서비스의 필수 항목을 보여 준다', async () => {
    reply('get', `${ME}/modes`, {
      ...NEW_MEMBER_MODES,
      requirements: [{ serviceMode: 'MATCH', missingItems: ['INCOME'] }],
    });
    await openApp('/profile-edit?service=MATCH');
    expect(await screen.findByText(/맞선에 필요한 항목이 1개/)).toBeOnTheScreen();
  });

  it('서버가 거절하면 문구를 보여 주고 화면에 남는다', async () => {
    replyError('patch', `${ME}/profile`, 400, {
      code: 'MEMBER-400-16',
      message: '필수 항목은 비울 수 없습니다.',
    });
    const user = await openApp('/profile-edit/hobby');
    await user.press(await screen.findByRole('checkbox', { name: '독서' }));
    await user.press(save());
    expect(await screen.findByText('필수 항목은 비울 수 없습니다.')).toBeOnTheScreen();
    expect(screen).toHavePathname('/profile-edit/hobby');
  });

  it('필수가 아닌 칸은 고른 값을 다시 비울 수 있다', async () => {
    reply('get', `${ME}/modes`, NEW_MEMBER_MODES);
    const sent = reply('patch', `${ME}/profile`, MY_INFO);
    const user = await openApp('/profile-edit/lifestyle');
    await user.press(await screen.findByRole('button', { name: '종교' }));
    await user.press(await screen.findByRole('button', { name: '지우기' }));
    const smoking = within(screen.getByLabelText('흡연'));
    await user.press(smoking.getByRole('radio', { name: '아니오' }));
    await user.press(save());
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]?.body).toMatchObject({
      lifestyle: { religion: null, isSmoker: null, isDrinker: MY_INFO.isDrinker },
    });
  });

  it('켜 둔 서비스에 필요한 칸은 비울 수 없다', async () => {
    const user = await openApp('/profile-edit/lifestyle');
    await user.press(await screen.findByRole('button', { name: '종교' }));
    expect(await screen.findByRole('radio', { name: '무교' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
  });

  it('MBTI 가 "모름" 이면 목록에 보여 주지 않는다', async () => {
    reply('get', ME, { ...MY_INFO, height: null, bodyType: null, mbti: 'NONE' });
    await openApp('/profile-edit');
    expect(await row(/외모.*아직/)).toBeOnTheScreen();
    expect(screen.queryByText('모름')).toBeNull();
  });

  it('회사명을 적으면 공개 여부를 켤 수 있다', async () => {
    const sent = reply('patch', `${ME}/profile`, MY_INFO);
    const user = await openApp('/profile-edit/job');
    const name = await screen.findByLabelText('회사명');
    const label = '다른 회원에게 회사명 보여 주기';
    expect(screen.queryByLabelText(label)).toBeNull();
    await user.type(name, '노바');
    await fireEvent(screen.getByLabelText(label), 'valueChange', true);
    await user.press(save());
    await waitFor(() =>
      expect(sent[0]?.body).toMatchObject({
        job: { companyName: '노바', companyPublic: 'Y' },
      }),
    );
  });

  it('특기를 골라 관심사와 함께 저장한다', async () => {
    const sent = reply('patch', `${ME}/profile`, MY_INFO);
    const user = await openApp('/profile-edit/hobby');
    // 관심사에도 "요리" 가 있어 아래쪽 특기 것을 누른다
    await user.press((await screen.findAllByRole('checkbox', { name: '요리' })).at(-1)!);
    await user.press(save());
    await waitFor(() =>
      expect(sent[0]?.body).toEqual({
        hobby: { hobbies: MY_INFO.hobbies, specialties: ['COOKING'] },
      }),
    );
  });

  it('유치원·대학원과 학교 공개 여부를 저장한다', async () => {
    const sent = reply('patch', `${ME}/profile`, MY_INFO);
    const user = await openApp('/profile-edit/education');
    await user.type(await screen.findByLabelText('대학원'), '노바대학원');
    await user.press(save());
    await waitFor(() =>
      expect(sent[0]?.body).toMatchObject({
        education: {
          kindergarten: null,
          graduateSchool: '노바대학원',
          graduateMajor: null,
          schoolPublic: 'N',
        },
      }),
    );
  });

  it('없는 묶음 주소면 목록으로 보낸다', async () => {
    await openApp('/profile-edit/nothing');
    await waitFor(() => expect(screen).toHavePathname('/profile-edit'));
  });
});

describe('이상형 묶음', () => {
  const PREFERENCE = `${ME}/preference`;
  const BASIC = { minAge: 27, maxAge: 29, minHeight: 160, maxHeight: 180, cities: ['서울'] };
  const field = (name: string) => screen.findByRole('button', { name });
  const radio = (name: string) => screen.findByRole('radio', { name });

  it('나이·키를 목록에서 골라 묶음 하나만 저장한다', async () => {
    reply('get', PREFERENCE, { ...EMPTY_PREFERENCE, ...BASIC, minAge: null, maxAge: null });
    const sent = reply('patch', PREFERENCE, { ...EMPTY_PREFERENCE, ...BASIC });
    const user = await openApp('/preference');
    await user.press(await row(/나이·키·지역.*정해 주세요/));
    await user.press(await field('최소 나이'));
    await user.press(await radio('27세'));
    await user.press(await field('최대 나이'));
    await user.press(await radio('29세'));
    await user.press(save());
    expect(await row(/나이·키·지역.*27~29세/)).toBeOnTheScreen();
    expect(sent[0]?.body).toEqual({ basic: BASIC });
  });

  it('최대에는 고른 최소 이상만 나오고, 최소를 올려 뒤집히면 최대를 비운다', async () => {
    reply('get', PREFERENCE, { ...EMPTY_PREFERENCE, ...BASIC });
    const sent = reply('patch', PREFERENCE, EMPTY_PREFERENCE);
    const user = await openApp('/preference/basic');
    await user.press(await field('최소 나이'));
    await user.press(await radio('30세'));
    await user.press(await field('최대 나이'));
    expect(await radio('30세')).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: '29세' })).toBeNull();
    await user.press(await radio('30세'));
    await user.press(await field('최소 키 (cm)'));
    await user.press(await radio('190cm'));
    await user.press(save());
    expect(await screen.findByText('항목을 선택해 주세요.')).toBeOnTheScreen();
    expect(sent).toHaveLength(0);
  });

  it('고르지 않은 항목이 있으면 저장하지 않는다', async () => {
    const sent = reply('patch', PREFERENCE, EMPTY_PREFERENCE);
    const user = await openApp('/preference/lifestyle');
    await user.press(
      await within(await screen.findByLabelText('흡연')).findByRole('radio', { name: '아니오' }),
    );
    await user.press(save());
    expect((await screen.findAllByText('항목을 선택해 주세요.')).length).toBe(2);
    expect(sent).toHaveLength(0);
    expect(screen.queryByText('상관없음')).toBeNull();
  });

  it('직업군을 여러 개 저장해 둔 회원도 열리고, 하나를 다시 골라 저장한다', async () => {
    reply('get', PREFERENCE, {
      ...EMPTY_PREFERENCE,
      jobCategories: ['OFFICE', 'IT'],
      educationLevels: ['UNIVERSITY'],
    });
    const sent = reply('patch', PREFERENCE, EMPTY_PREFERENCE);
    const user = await openApp('/preference/career');
    await user.press(await field('직업군'));
    await user.press((await screen.findAllByRole('radio'))[0]!);
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
    await user.press(save());
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]?.body).toMatchObject({
      career: { jobCategories: [expect.any(String)], educationLevels: ['UNIVERSITY'] },
    });
  });

  it('취소를 누르면 한 번 묻고 저장하지 않은 채 목록으로 간다', async () => {
    const sent = reply('patch', PREFERENCE, EMPTY_PREFERENCE);
    const user = await openApp('/preference/hobby');
    await user.press((await screen.findAllByRole('checkbox'))[0]!);
    await user.press(screen.getByRole('button', { name: '취소' }));
    expect(await screen.findByText('저장하지 않고 나갈까요?')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: '나가기' }));
    await waitFor(() => expect(screen).toHavePathname('/preference'));
    expect(sent).toHaveLength(0);
  });

  it('바꾼 값이 없으면 취소를 눌러 바로 목록으로 간다', async () => {
    const user = await openApp('/profile-edit/hobby');
    await user.press(await screen.findByRole('button', { name: '취소' }));
    await waitFor(() => expect(screen).toHavePathname('/profile-edit'));
    expect(screen.queryByText('저장하지 않고 나갈까요?')).toBeNull();
  });

  it('관심사는 체크박스이고 프로필에서는 5개까지만 고른다', async () => {
    reply('get', ME, { ...MY_INFO, hobbies: [] });
    const user = await openApp('/profile-edit/hobby');
    // 특기 칸은 바로 그려지므로, 서버에서 받는 관심사("독서")가 나올 때까지 기다린다
    await screen.findByRole('checkbox', { name: '독서' });
    for (let i = 0; i < 5; i += 1) await user.press(screen.getAllByRole('checkbox')[i]!);
    const boxes = screen.queryAllByRole('checkbox');
    expect(boxes.length).toBeGreaterThan(5);
    expect(boxes[5]).toBeDisabled();
  });

  it('MBTI 조건에는 "모름" 이 없다', async () => {
    const user = await openApp('/preference/appearance');
    await user.press(await screen.findByRole('button', { name: 'MBTI' }));
    expect(await screen.findByRole('checkbox', { name: 'INFP' })).toBeOnTheScreen();
    expect(screen.queryByRole('checkbox', { name: '모름' })).toBeNull();
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
  });

  it('범위 순서 오류를 묶음 이름이 붙은 채로 받아도 칸 아래에 보여 준다', async () => {
    reply('get', PREFERENCE, { ...EMPTY_PREFERENCE, ...BASIC });
    replyError('patch', PREFERENCE, 400, {
      code: 'COMMON-400-01',
      message: '입력값 오류',
      violations: [{ field: 'basic.ageOrdered', message: '순서가 바뀌었습니다.' }],
    });
    const user = await openApp('/preference/basic');
    await screen.findByRole('button', { name: '최소 나이' });
    await user.press(save());
    expect(await screen.findByText('순서가 바뀌었습니다.')).toBeOnTheScreen();
  });

  it('소개팅 회원에게는 결혼·가족과 연 소득을 보여 주지 않는다', async () => {
    const user = await openApp('/preference');
    await user.press(await row(/직업·학력/));
    expect(await screen.findByRole('button', { name: '최종 학력' })).toBeOnTheScreen();
    expect(screen.queryByText('연 소득')).toBeNull();
    await act(() => router.back());
    expect(await row(/생활 습관/)).toBeOnTheScreen();
    expect(screen.queryByText('결혼·가족')).toBeNull();
  });
});
