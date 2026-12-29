/** 화면마다 "한 단계 위 화면". 이전 화면이 없을 때(새로고침, 알림·주소로 바로 열기) 뒤로가기가 여기로 간다 */
import type { Href } from 'expo-router';

export interface Session {
  isLoggedIn: boolean;
  needsProfile: boolean;
}

type Params = Partial<Record<string, string>>;
type Parent = (params: Params, session: Session) => Href;

/** 로그인 상태에 맞는 첫 화면 */
const home = ({ isLoggedIn, needsProfile }: Session): Href => {
  if (!isLoggedIn) return '/login';
  return needsProfile ? '/profile-setup' : '/';
};
/** 로그인 전에도 여는 화면의 위: 회원은 내 정보, 아니면 첫 화면 */
const menu: Parent = (_, session) =>
  session.isLoggedIn && !session.needsProfile ? '/me' : home(session);

/** `service` 는 아직 켜지 않은 서비스의 항목을 보고 있을 때만 붙는다 */
const withService = (pathname: '/profile-edit' | '/preference', { service }: Params): Href =>
  service ? { pathname, params: { service } } : pathname;

/** `null` 은 뒤로가기를 두지 않는 화면 (하단 탭 화면, 로그인, 프로필 이어서 입력) */
export const PARENT_ROUTES: Record<string, Parent | null> = {
  '(tabs)': null,
  login: null,
  'profile-setup': null,

  'members/[userUuid]': () => '/',
  'report/[userUuid]': ({ userUuid, from }) =>
    from === 'chat' ? '/chats' : `/members/${userUuid}`,
  'chats/[roomId]': () => '/chats',
  notifications: () => '/',
  'profile-edit/index': () => '/me',
  'profile-edit/[group]': (params) => withService('/profile-edit', params),
  photos: () => '/me',
  'preference/index': () => '/me',
  'preference/[group]': (params) => withService('/preference', params),
  modes: () => '/me',
  survey: () => '/',
  'survey-answers': () => '/me',
  approval: () => '/me',
  sanctions: () => '/me',
  blocks: () => '/me',
  password: () => '/settings',
  withdraw: (_, { needsProfile }) => (needsProfile ? '/profile-setup' : '/settings'),
  'inquiries/index': () => '/me',
  'inquiries/new': () => '/inquiries',
  'inquiries/[inquiryId]': () => '/inquiries',
  signup: () => '/login',
  'reset-password': () => '/login',
  'notices/index': menu,
  'notices/[noticeId]': () => '/notices',
  settings: menu,
  error: (_, session) => home(session),
  '+not-found': (_, session) => home(session),
};
