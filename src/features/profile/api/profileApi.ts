/**
 * 내 정보 API (nova-api auth 서비스 `MemberProfileController`, 토큰 필요)
 *
 * | 이름 | 메서드·주소 | 응답 |
 * |---|---|---|
 * | getMe | `GET /api/member/v1/members/me` | `MyInfo` |
 * | patch | `PATCH /api/member/v1/members/me/profile` | `MyInfo` (바뀐 내 정보) |
 *
 * 프로필 수정은 **보낸 묶음만** 바꾼다. 다만 보낸 묶음 안에서 뺀 항목은 지워진다.
 */
import type { toProfilePatch } from '@/features/signup';
import { http } from '@/shared/api/http';
import type { MyInfo } from '../model/types';

type ProfilePatch = ReturnType<typeof toProfilePatch>;

export const PROFILE_API = {
  ME: '/api/member/v1/members/me',
  PROFILE: '/api/member/v1/members/me/profile',
} as const;

export const profileApi = {
  /** 내 정보 보기 */
  getMe: () => http.get<MyInfo>(PROFILE_API.ME),
  /** 프로필 묶음별 수정 */
  patch: (request: ProfilePatch) => http.patch<MyInfo, ProfilePatch>(PROFILE_API.PROFILE, request),
};
