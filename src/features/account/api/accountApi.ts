/**
 * 내 계정 API: 비밀번호·약관·탈퇴 (`AccountController`), 이용 서비스, 이상형, 가입 승인, 제재
 */
import type { LoginResponse } from '@/features/auth';
import type { Agreements } from '@/features/profile';
import { http } from '@/shared/api/http';
import type {
  AgreementsUpdateRequest,
  Approval,
  PasswordChangeRequest,
  Preference,
  Sanctions,
  ServiceMode,
  ServiceModeInfo,
  WithdrawRequest,
} from '../model/types';

export const ACCOUNT_API = {
  PASSWORD: '/api/auth/v1/members/me/password',
  AGREEMENTS: '/api/auth/v1/members/me/agreements',
  WITHDRAW: '/api/auth/v1/members/me/withdraw',
  SERVICE_MODE: '/api/auth/v1/members/me/service-mode',
  PREFERENCE: '/api/auth/v1/members/me/preference',
  APPROVAL: '/api/auth/v1/members/me/approval',
  SANCTIONS: '/api/auth/v1/members/me/sanctions',
} as const;

/** 서버 오류 코드 */
export const ACCOUNT_ERROR = {
  /** 지금 비밀번호가 틀림 */
  CURRENT_PASSWORD_MISMATCH: 'AUTH-400-06',
  /** 새 비밀번호가 지금과 같음 */
  SAME_AS_OLD_PASSWORD: 'AUTH-400-07',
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
  getServiceMode: () => http.get<ServiceModeInfo>(ACCOUNT_API.SERVICE_MODE),
  updateServiceMode: (serviceMode: ServiceMode) =>
    http.put<ServiceModeInfo>(ACCOUNT_API.SERVICE_MODE, { serviceMode }),
  getPreference: () => http.get<Preference>(ACCOUNT_API.PREFERENCE),
  /** 전체 교체. 보내지 않은 조건은 "상관없음" 이 된다 */
  updatePreference: (preference: Preference) =>
    http.put<Preference, Preference>(ACCOUNT_API.PREFERENCE, preference),
  getApproval: () => http.get<Approval>(ACCOUNT_API.APPROVAL),
  /** 반려된 뒤 다시 신청 */
  requestApproval: () => http.post<Approval>(ACCOUNT_API.APPROVAL),
  getSanctions: () => http.get<Sanctions>(ACCOUNT_API.SANCTIONS),
};
