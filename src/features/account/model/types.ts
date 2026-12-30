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

/** 소개팅/맞선 모드에서 쓰는 서비스 (DATE 소개팅, MATCH 맞선) */
export type ServiceMode = 'DATE' | 'MATCH';

/** 내 모드 (`MemberModeDto.ModesResponse`) */
export interface Modes {
  friendEnabled: boolean;
  datingEnabled: boolean;
  /** 소개팅/맞선을 켤 수 있는지. 성별이 남성·여성이 아니면 false */
  datingAvailable: boolean;
  /** 꺼져 있어도 값이 온다. 켜졌는지는 `datingEnabled` 로 판단한다 */
  serviceMode: ServiceMode;
  /** 내 나이에 고를 수 있는 서비스 */
  selectable: ServiceMode[];
  /** 고를 수 있는 서비스마다 더 채워야 하는 항목. 앱이 모르는 항목 코드가 올 수 있다 */
  requirements: { serviceMode: ServiceMode; missingItems: string[] }[];
}

export interface ModeChangeRequest {
  enabled: boolean;
  /** 소개팅/맞선을 켤 때만. 켜진 채로 보내면 서비스만 바뀐다 */
  serviceMode?: ServiceMode;
}

/** 가입 승인 상태 */
export interface Approval {
  approval: 'WAITING' | 'REJECTED' | 'APPROVED';
  rejectedReason: string | null;
  rejectedAt: string | null;
  /** 반려 종류. 반려됐을 때만 있다 */
  rejectType: 'RETRY' | 'DAYS30' | 'PERMANENT' | null;
  /** 다시 신청할 수 있는 날(`YYYY-MM-DD`). 30일 반려일 때만 있다 */
  reapplyAvailableOn: string | null;
  /** 영구 반려 이의 상태. 이의를 냈을 때만 있다 */
  appealStatus: 'WAITING' | 'ACCEPTED' | 'DECLINED' | null;
}

/** 내 소개팅 신청 (만 30세까지는 승인받아야 소개팅을 켤 수 있다) */
export interface DatingApplication {
  /** 신청한 적이 없으면 null */
  status: 'WAITING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | null;
  /** 신청 없이 바로 켤 수 있는지 (승인받았고, 끈 지 6개월 안) */
  approved: boolean;
  rejectType: Approval['rejectType'];
  rejectedReason: string | null;
  appliedAt: string | null;
  reapplyAvailableOn: string | null;
  appealStatus: Approval['appealStatus'];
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

/** 이상형 (`PreferenceDto.Preference`). 비운 항목은 아직 정하지 않은 것이다 */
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
