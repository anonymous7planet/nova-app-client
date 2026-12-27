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
}

export interface MemberProfile {
  summary: MemberCard;
  images: MemberImage[];
  hobbies: string[];
  introductions: { title: string; content: string }[];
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
