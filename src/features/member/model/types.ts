/** 다른 회원: 소개·친구·차단·신고 타입 (nova-api `RecommendationDto`, `FriendDto`, `BlockDto`, `ReportDto`) */

import type { MemberMode, YesNo } from '@/shared/api/codes';

export interface MemberImage {
  imageId: number;
  url: string;
  isIdPhoto: YesNo;
}

/** 소개 카드. 친구·요청·채팅방·알림에서도 같은 모양으로 온다 */
export interface MemberCard {
  userUuid: string;
  nickname: string;
  age: number;
  city: string | null;
  mainImage: MemberImage | null;
  /** 나와 겹치는 관심사 (hobby 코드) */
  commonHobbies: string[] | null;
  /** 잘 맞는 정도 (0~100). 확률이 아니다 */
  score: number | null;
  /** 맞선 설문에서 생각이 비슷한 분류 코드 (최대 3개, 비슷한 것부터) */
  similarCategories: string[] | null;
  /** 접속 표시. 1주일보다 오래됐으면 null */
  lastActive?: 'TODAY' | 'WITHIN_3_DAYS' | 'WITHIN_WEEK' | null;
}

export interface MemberProfile {
  summary: MemberCard;
  images: MemberImage[];
  hobbies: string[];
  introductions: { title: string; content: string }[];
  /** 최종 학력 (educationLevel 코드) */
  educationLevel: string | null;
  /** 종교 (religion 코드) */
  religion: string | null;
  /** 나와 상대가 모두 맞선 회원일 때만 온다 */
  matchInfo: MatchInfo | null;
  /** 특기 코드 */
  specialties: string[];
  // 회사명과 학교·전공은 본인이 공개했을 때만 값이 있다
  companyName: string | null;
  kindergarten: string | null;
  elementarySchool: string | null;
  middleSchool: string | null;
  highSchool: string | null;
  university: string | null;
  major: string | null;
  graduateSchool: string | null;
  graduateMajor: string | null;
  /** 본인이 적은 기본 정보. 모름으로 고른 MBTI·혈액형은 null */
  basicInfo?: BasicInfo | null;
  /** 내 이상형 조건 중 상대가 맞는 수. 정한 조건이 없으면 null */
  matchedConditions?: number | null;
  /** 최근 90일 친구 요청에 답한 비율(%). 받은 요청이 5개보다 적으면 null */
  answerRate?: number | null;
  /** 운영팀이 사진을 확인했는지 */
  /** 지금 친구 요청을 보낼 수 있는지 */
  canRequest: boolean;
  photoReviewed?: boolean;
}

export interface BasicInfo {
  height: number | null;
  bodyType: string | null;
  mbti: string | null;
  bloodType: string | null;
  jobCategory: string | null;
  smoker: YesNo | null;
  drinker: YesNo | null;
}

/** 맞선 회원끼리만 보는 정보. 적지 않은 칸은 null */
export interface MatchInfo {
  incomeRange: string | null;
  maritalStatus: string | null;
  hasChildren: YesNo | null;
  marriagePlan: string | null;
  siblingOrder: string | null;
}

export interface Friend {
  mode: MemberMode;
  member: MemberCard;
  friendsSince: string;
}

export type FriendRequestDirection = 'RECEIVED' | 'SENT';
/** ENDED 는 거절·취소·만료를 구분하지 않는다 */
export type FriendRequestStatus = 'PENDING' | 'ACCEPTED' | 'ENDED';

export interface FriendRequest {
  requestId: number;
  mode: MemberMode;
  member: MemberCard;
  status: FriendRequestStatus;
  requestedAt: string;
  expiresAt: string;
}

export interface FriendRequestResult {
  requestId: number;
  /** 상대도 나에게 요청했으면 바로 `ACCEPTED` */
  status: FriendRequestStatus;
}

export interface BlockedMember {
  userUuid: string;
  nickname: string;
  blockedAt: string;
}
