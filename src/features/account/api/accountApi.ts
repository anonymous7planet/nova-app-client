/**
 * 내 계정 API: 비밀번호·약관·탈퇴 (`AccountController`), 내 모드, 이상형, 가입 승인, 제재
 */
import type { LoginResponse } from '@/features/auth';
import type { Agreements } from '@/features/profile';
import type { MemberMode } from '@/shared/api/codes';
import { http } from '@/shared/api/http';
import type { toPreferencePatch } from '../model/preference';
import type {
  AgreementsUpdateRequest,
  Approval,
  DatingApplication,
  ServiceMode,
  ModeChangeRequest,
  Modes,
  PasswordChangeRequest,
  Preference,
  Sanctions,
  WithdrawRequest,
} from '../model/types';

type PreferencePatch = ReturnType<typeof toPreferencePatch>;

export const ACCOUNT_API = {
  PASSWORD: '/api/auth/v1/members/me/password',
  AGREEMENTS: '/api/auth/v1/members/me/agreements',
  WITHDRAW: '/api/auth/v1/members/me/withdraw',
  MODES: '/api/member/v1/members/me/modes',
  PREFERENCE: '/api/member/v1/members/me/preference',
  APPROVAL: '/api/member/v1/members/me/approval',
  APPEAL: '/api/member/v1/members/me/approval/appeal',
  SERVICE_MODE: '/api/member/v1/members/me/service-mode',
  DATING_APPLICATION: '/api/member/v1/members/me/dating-application',
  DATING_APPEAL: '/api/member/v1/members/me/dating-application/appeal',
  MATCH_APPLICATION: '/api/member/v1/members/me/match-application',
  SANCTIONS: '/api/member/v1/members/me/sanctions',
} as const;

/** 서버 오류 코드 */
export const ACCOUNT_ERROR = {
  /** 지금 비밀번호가 틀림 */
  CURRENT_PASSWORD_MISMATCH: 'AUTH-400-06',
  /** 새 비밀번호가 지금과 같음 */
  SAME_AS_OLD_PASSWORD: 'AUTH-400-07',
  /** 소개팅/맞선 필수 항목이 모자람. 무엇이 모자란지는 내 모드의 `requirements` 에 있다 */
  DATING_ITEMS_MISSING: 'MEMBER-400-14',
  DATING_APPLICATION_REQUIRED: 'MEMBER-409-27',
  /** 승인 없이 맞선을 켜려 함 */
  MATCH_APPLICATION_REQUIRED: 'MEMBER-409-29',
  /** 비밀번호를 여러 번 틀려 잠시 잠김 */
  LOCKED: 'AUTH-423-01',
} as const;

export const accountApi = {
  changePassword: (request: PasswordChangeRequest) =>
    http.put<LoginResponse, PasswordChangeRequest>(ACCOUNT_API.PASSWORD, request),
  updateAgreements: (request: AgreementsUpdateRequest) =>
    http.put<Agreements, AgreementsUpdateRequest>(ACCOUNT_API.AGREEMENTS, request),
  withdraw: (request: WithdrawRequest) =>
    http.post<null, WithdrawRequest>(ACCOUNT_API.WITHDRAW, request),
  getModes: () => http.get<Modes>(ACCOUNT_API.MODES),
  changeMode: (mode: MemberMode, request: ModeChangeRequest) =>
    http.put<Modes, ModeChangeRequest>(`${ACCOUNT_API.MODES}/${mode}`, request),
  getPreference: () => http.get<Preference>(ACCOUNT_API.PREFERENCE),
  /** 보낸 묶음만 바꾼다. 묶음 안에서 뺀 조건은 지워진다 */
  patchPreference: (request: PreferencePatch) =>
    http.patch<Preference, PreferencePatch>(ACCOUNT_API.PREFERENCE, request),
  getApproval: () => http.get<Approval>(ACCOUNT_API.APPROVAL),
  /** 반려된 뒤 다시 신청 */
  requestApproval: () => http.post<Approval>(ACCOUNT_API.APPROVAL),
  /** 영구 반려에 이의를 낸다 (한 번만) */
  appealApproval: (content: string) =>
    http.post<Approval, { content: string }>(ACCOUNT_API.APPEAL, { content }),
  getDatingApplication: () => http.get<DatingApplication>(ACCOUNT_API.DATING_APPLICATION),
  requestDatingApplication: () => http.post<DatingApplication>(ACCOUNT_API.DATING_APPLICATION),
  cancelDatingApplication: () => http.delete<DatingApplication>(ACCOUNT_API.DATING_APPLICATION),
  appealDatingApplication: (content: string) =>
    http.post<DatingApplication, { content: string }>(ACCOUNT_API.DATING_APPEAL, { content }),
  /** 모양은 소개팅 신청과 같다 */
  getMatchApplication: () => http.get<DatingApplication>(ACCOUNT_API.MATCH_APPLICATION),
  /** 쓸 서비스(소개팅·맞선)만 고른다. 모드를 켜지는 않는다 */
  putServiceMode: (serviceMode: ServiceMode) =>
    http.put<unknown, { serviceMode: ServiceMode }>(ACCOUNT_API.SERVICE_MODE, { serviceMode }),
  getSanctions: () => http.get<Sanctions>(ACCOUNT_API.SANCTIONS),
};
