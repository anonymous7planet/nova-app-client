/** 소개·친구·차단·신고 API. 볼 수 없는 회원이면 404 `MEMBER-404-01` */
import type { MemberMode } from '@/shared/api/codes';
import { http } from '@/shared/api/http';
import { appendFile } from '@/shared/files';
import type { ReportFormValues } from '../model/report';
import type {
  BlockedMember,
  Friend,
  FriendRequest,
  FriendRequestDirection,
  FriendRequestResult,
  MemberCard,
  MemberProfile,
} from '../model/types';

const BASE = '/api/member/v1';
const FRIEND_REQUESTS = `${BASE}/friend-requests`;
/** 증거 파일은 최대 50MB 라 기본 제한 시간을 넘을 수 있다 */
const UPLOAD_TIMEOUT_MS = 180_000;

export const REQUEST_ERROR = {
  /** 이미 요청했거나 차단·신고로 끝난 사이라 보낼 수 없음 */
  ALREADY_SENT: 'MEMBER-409-06',
} as const;

export const memberApi = {
  /** 오늘 소개된 회원 (최대 3명, 없으면 빈 배열) */
  recommendations: () => http.get<MemberCard[]>(`${BASE}/recommendations`),
  profile: (userUuid: string) => http.get<MemberProfile>(`${BASE}/recommendations/${userUuid}`),

  friends: (mode: MemberMode) => http.get<Friend[]>(`${BASE}/friends`, { params: { mode } }),
  /** 이 모드의 친구만 삭제한다. 나중에 서로 한 번 더 요청할 수 있다 */
  removeFriend: ({ userUuid, mode }: { userUuid: string; mode: MemberMode }) =>
    http.delete(`${BASE}/friends/${userUuid}`, { params: { mode } }),
  friendRequests: (mode: MemberMode, direction: FriendRequestDirection) =>
    http.get<FriendRequest[]>(FRIEND_REQUESTS, { params: { direction, mode } }),
  /** 소개받은 회원이나 친구였다가 삭제한 회원에게 보낸다. 더 보낼 수 없으면 `REQUEST_ERROR.ALREADY_SENT` */
  requestFriend: (request: { userUuid: string; mode: MemberMode }) =>
    http.post<FriendRequestResult>(FRIEND_REQUESTS, request),
  acceptRequest: (requestId: number) => http.post(`${FRIEND_REQUESTS}/${requestId}/accept`),
  rejectRequest: (requestId: number) => http.post(`${FRIEND_REQUESTS}/${requestId}/reject`),
  cancelRequest: (requestId: number) => http.delete(`${FRIEND_REQUESTS}/${requestId}`),

  blocks: () => http.get<BlockedMember[]>(`${BASE}/blocks`),
  block: (userUuid: string) => http.post(`${BASE}/blocks`, { userUuid }),
  unblock: (userUuid: string) => http.delete(`${BASE}/blocks/${userUuid}`),

  report: (userUuid: string, { reasonCode, description, files }: ReportFormValues) => {
    const form = new FormData();
    form.append('reportedUserUuid', userUuid);
    form.append('reasonCode', reasonCode);
    if (description) form.append('description', description);
    files.forEach((file) => appendFile(form, 'files', file));
    return http.post(`${BASE}/reports`, form, { timeout: UPLOAD_TIMEOUT_MS });
  },
};
