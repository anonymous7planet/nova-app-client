/**
 * 계정 관리 요청 타입 (nova-api `AccountDto`)
 */
import type { YesNo } from '@/shared/api/codes';

/** 비밀번호 변경 요청 (`PasswordChangeRequest`) */
export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}

/** 탈퇴 요청 (`WithdrawRequest`). 사유는 선택, 200자까지 */
export interface WithdrawRequest {
  password: string;
  reason: string | null;
}

/** 선택 약관 동의 변경 요청 (`AgreementsUpdateRequest`) */
export interface AgreementsUpdateRequest {
  isLocationAgreed: YesNo;
  isMarketingAgreed: YesNo;
}

/** 이용 서비스 (FRIEND 소개팅, MATCH 맞선). 앱이 모르는 값이 오면 코드 그대로 보여 준다 */
export type ServiceMode = 'FRIEND' | 'MATCH';

export interface ServiceModeInfo {
  serviceMode: ServiceMode;
  /** 내 나이에 고를 수 있는 서비스. 하나뿐이면 바꿀 수 없다 */
  selectable: ServiceMode[];
}

/** 가입 승인 상태 */
export interface Approval {
  approval: 'WAITING' | 'REJECTED' | 'APPROVED';
  rejectedReason: string | null;
  rejectedAt: string | null;
}

export interface Sanction {
  sanctionId: number;
  type: 'WARNING' | 'SUSPENSION' | 'PERMANENT';
  violationCode: string;
  points: number;
  startedAt: string;
  /** 끝나는 날이 없으면 null */
  endsAt: string | null;
}

export interface Sanctions {
  /** 지금 유효한 위반 점수 */
  currentPoints: number;
  sanctions: Sanction[];
}

/** 이상형 (`PreferenceDto.Preference`). 비운 항목은 "상관없음" 이다 */
export interface Preference {
  minAge: number | null;
  maxAge: number | null;
  minHeight: number | null;
  maxHeight: number | null;
  cities: string[];
  mbtis: string[];
  bloodTypes: string[];
  educationLevels: string[];
  jobCategories: string[];
  religions: string[];
  bodyTypes: string[];
  incomeRanges: string[];
  maritalStatuses: string[];
  marriagePlans: string[];
  siblingOrders: string[];
  hobbies: string[];
  smoker: YesNo | null;
  drinker: YesNo | null;
  hasChildren: YesNo | null;
}
