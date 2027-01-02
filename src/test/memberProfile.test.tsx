/** 다른 회원 프로필의 본인 입력 정보와, 소개팅에 필요한 학력·종교를 채우는 흐름을 검사한다 */
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/features/auth';
import type { MemberProfile } from '@/features/member/model/types';
import { tokenStore } from '@/shared/auth/tokenStore';
import { tokenInfo } from './msw/fixtures';
import { reply } from './msw/reply';
import { DATE_MODES, JIWOO, JIWOO_PROFILE } from './msw/samples';
import { renderApp } from './renderApp';

const MODES = '/api/member/v1/members/me/modes';

async function openApp(url: string) {
  useAuthStore.setState({
    user: { email: 'user@nova.com', name: '홍길동', gender: 'M' },
    status: 'checking',
  });
  tokenStore.setTokens(tokenInfo('saved'));
  await renderApp(url);
  return userEvent.setup();
}
async function openProfile(change: Partial<MemberProfile> = {}) {
  reply('get', '/api/member/v1/recommendations/:userUuid', { ...JIWOO_PROFILE, ...change });
  await openApp(`/members/${JIWOO.userUuid}`);
  await screen.findByText('저는 이런 사람이에요');
}
const missing = (...missingItems: string[]) => ({
  ...DATE_MODES,
  requirements: [{ serviceMode: 'DATE', missingItems }],
});

describe('회원 프로필의 본인 입력 정보', () => {
  it('소개팅 회원에게는 학력과 종교만 보여 준다', async () => {
    await openProfile();
    expect(await screen.findByText('대학교 졸업')).toBeOnTheScreen();
    expect(await screen.findByText('무교')).toBeOnTheScreen();
    expect(screen.getAllByText('본인 입력')).toHaveLength(1);
    expect(screen.queryByText('결혼·가족')).toBeNull();
    expect(screen.queryByText('연 소득')).toBeNull();
  });

  it('맞선 회원끼리는 소득과 결혼·가족도 보여 주고, 적지 않은 칸은 숨긴다', async () => {
    await openProfile({
      matchInfo: {
        incomeRange: 'PRIVATE',
        maritalStatus: 'SINGLE',
        hasChildren: 'N',
        marriagePlan: 'WITHIN_1Y',
        siblingOrder: null,
      },
    });
    for (const text of ['비공개', '미혼', '없음', '1년 이내'])
      expect(await screen.findByText(text)).toBeOnTheScreen();
    expect(screen.getAllByText('본인 입력')).toHaveLength(2);
    expect(screen.queryByText('형제 관계')).toBeNull();
  });

  it('특기와 공개한 회사·학교를 보여 준다', async () => {
    await openProfile({
      specialties: ['COOKING'],
      companyName: '노바컴퍼니',
      university: '노바대학교',
    });
    for (const text of ['요리', '노바컴퍼니', '노바대학교', '직장·학교'])
      expect(await screen.findByText(text)).toBeOnTheScreen();
    expect(screen.queryByText('대학원')).toBeNull();
  });

  it('접속 표시, 추가 기본 정보, 잘 맞는 이유, 믿을 수 있는 정보를 보여 준다', async () => {
    await openProfile({
      summary: { ...JIWOO, lastActive: 'WITHIN_3_DAYS' },
      basicInfo: {
        height: 165,
        bodyType: null,
        mbti: null,
        bloodType: null,
        jobCategory: null,
        smoker: 'N',
        drinker: 'Y',
      },
      matchedConditions: 3,
      answerRate: 80,
      photoReviewed: true,
    });
    for (const text of [
      '3일 이내 접속',
      '165',
      '안 함',
      '함',
      '겹치는 관심사 2개 · 원하는 조건 3개가 맞아요',
      '사진 확인 완료',
      '친구 요청 답한 비율 80%',
    ])
      expect(await screen.findByText(text)).toBeOnTheScreen();
    expect(screen.queryByText('체형')).toBeNull();
  });

  it('사진을 누르면 크게 보고 닫는다', async () => {
    await openProfile();
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: '사진 1 크게 보기' }));
    await user.press(await screen.findByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('button', { name: '닫기' })).toBeNull();
  });

  it('적은 정보가 없으면 카드를 보여 주지 않는다', async () => {
    await openProfile({ educationLevel: null, religion: null });
    expect(screen.queryByText('본인 입력')).toBeNull();
  });
});

describe('소개팅 필수 항목의 학력·종교', () => {
  it('모자라면 내 모드에서 프로필로 보내고, 학력과 생활 습관에 남은 수를 보여 준다', async () => {
    reply('get', MODES, missing('EDUCATION', 'RELIGION'));
    const user = await openApp('/modes');
    await user.press(await screen.findByRole('button', { name: '내 프로필, 학력, 종교' }));
    expect(await screen.findByRole('button', { name: /학력.*1개 남음/ })).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: /생활 습관.*1개 남음/ }));
    await waitFor(() => expect(screen).toHavePathname('/profile-edit/lifestyle'));
  });

  it('채우고 돌아오면 내 모드의 모자란 항목이 바로 사라진다', async () => {
    reply('get', MODES, missing('ID_PHOTO'));
    const user = await openApp('/modes');
    await user.press(await screen.findByRole('button', { name: '프로필 사진, 증명사진 1장' }));
    await screen.findByText('지금 사진');
    reply('get', MODES, DATE_MODES);
    await act(() => router.back());
    await waitFor(() => expect(screen).toHavePathname('/modes'));
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: '프로필 사진, 증명사진 1장' })).toBeNull(),
    );
  });
});
