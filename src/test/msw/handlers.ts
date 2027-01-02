/**
 * 기본 가짜 API (MSW)
 *
 * MSW: 실제 서버 없이 네트워크 요청을 가로채 정해 둔 응답을 돌려준다 (Spring 의 WireMock 비유).
 * 테스트마다 다른 응답이 필요하면 테스트 안에서 `server.use(http.post(...))` 로 덮어쓴다.
 */
import { http, HttpResponse } from 'msw';
import { ENUM_CODES, ENUM_CODES_EN, GROUP_CODES, localizeGroupCodes } from './codes';
import { fail, ok, tokenInfo } from './fixtures';
import {
  APPROVED,
  chatMessage,
  DATE_MODES,
  EMPTY_PREFERENCE,
  INQUIRY,
  JIWOO,
  JIWOO_PROFILE,
  JIWOO_ROOM,
  MY_INFO,
  NO_DISPLAYS,
  NO_SANCTIONS,
  NOTICE,
  onePage,
} from './samples';

export const API = (path: string) => `http://localhost${path}`;

/** 늘 같은 값을 돌려주는 조회 API */
const GET_RESPONSES: Record<string, unknown> = {
  '/api/auth/v1/signup/availability': {
    maleAvailable: true,
    femaleAvailable: true,
    dailyAvailable: true,
  },
  '/api/member/v1/members/me': MY_INFO,
  '/api/member/v1/notifications/settings': {
    meeting: true,
    friendChat: true,
    introduction: true,
    notice: true,
  },
  '/api/member/v1/members/me/profile-images': [],
  '/api/member/v1/members/me/approval': APPROVED,
  '/api/member/v1/members/me/modes': DATE_MODES,
  '/api/system/v1/codes/regions': { 서울: ['종로구', '마포구', '강남구'], 경기: ['성남시'] },
  '/api/member/v1/members/me/match-application': {
    status: 'APPROVED',
    approved: true,
    rejectType: null,
    rejectedReason: null,
    appliedAt: null,
    reapplyAvailableOn: null,
    appealStatus: null,
  },
  '/api/member/v1/members/me/dating-application': {
    status: 'APPROVED',
    approved: true,
    rejectType: null,
    rejectedReason: null,
    appliedAt: null,
    reapplyAvailableOn: null,
    appealStatus: null,
  },
  '/api/member/v1/members/me/preference': EMPTY_PREFERENCE,
  '/api/member/v1/members/me/sanctions': NO_SANCTIONS,
  '/api/member/v1/recommendations': [JIWOO],
  '/api/member/v1/recommendations/:userUuid': JIWOO_PROFILE,
  '/api/member/v1/friends': [],
  '/api/member/v1/friend-requests': [],
  '/api/member/v1/blocks': [],
  '/api/member/v1/chat-rooms/:roomId/messages': {
    messages: [chatMessage(11), chatMessage(12)],
    hasMore: false,
    partnerReadMessageId: 0,
    sendable: true,
  },
  '/api/member/v1/notifications': { notifications: [], unreadCount: 0, nextBefore: null },
  '/api/member/v1/inquiries': onePage([INQUIRY.summary]),
  '/api/member/v1/inquiries/:inquiryId': INQUIRY,
  '/api/system/v1/displays': NO_DISPLAYS,
  '/api/system/v1/notices': onePage([NOTICE]),
  '/api/system/v1/notices/:noticeId': NOTICE,
};

export const handlers = [
  ...Object.entries(GET_RESPONSES).map(([path, data]) =>
    http.get(API(path), () => HttpResponse.json(ok(data))),
  ),
  // 친구찾기 대화는 아직 없다
  http.get(API('/api/member/v1/chat-rooms'), ({ request }) =>
    HttpResponse.json(
      ok(new URL(request.url).searchParams.get('mode') === 'FRIEND' ? [] : [JIWOO_ROOM]),
    ),
  ),
  http.post(API('/api/member/v1/chat-rooms/:roomId/read'), () => HttpResponse.json(ok(null))),
  http.post(API('/api/member/v1/notifications/read'), () => HttpResponse.json(ok(null))),

  http.post(API('/api/auth/v1/login'), async ({ request }) => {
    const { body } = (await request.json()) as { body: { email: string; password: string } };
    if (body.password !== 'password1!') {
      return HttpResponse.json(
        fail({ code: 'AUTH-400-03', message: '아이디 또는 비밀번호가 올바르지 않습니다.' }),
        { status: 400 },
      );
    }
    return HttpResponse.json(
      ok({ email: body.email, name: '홍길동', gender: 'M', tokenInfo: tokenInfo() }),
    );
  }),

  http.post(API('/api/auth/v1/token/refresh'), () =>
    HttpResponse.json(ok({ tokenInfo: tokenInfo('refreshed') })),
  ),

  http.post(API('/api/auth/v1/logout'), () => HttpResponse.json(ok(null))),

  http.post(API('/api/auth/v1/logout/all'), () => HttpResponse.json(ok(null))),

  // 서버 코드 (shared/hooks/useEnumCodes). 언어마다 이름이 다르다
  http.get(API('/api/system/v1/codes/enums/:name'), ({ params, request }) => {
    const name = String(params.name);
    const english =
      request.headers.get('Accept-Language') === 'en' ? ENUM_CODES_EN[name] : undefined;
    const codes = english ?? ENUM_CODES[name];
    return codes
      ? HttpResponse.json(ok(codes))
      : HttpResponse.json(fail({ code: 'SYSTEM-404-01', message: '코드를 찾을 수 없습니다.' }), {
          status: 404,
        });
  }),

  // DB 공통 코드 그룹. 없는 그룹이면 서버처럼 빈 목록
  http.get(API('/api/system/v1/codes/groups/:group'), ({ params, request }) => {
    const lang = request.headers.get('Accept-Language') ?? 'ko';
    return HttpResponse.json(ok(localizeGroupCodes(GROUP_CODES[String(params.group)] ?? [], lang)));
  }),
];
