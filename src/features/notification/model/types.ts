/** 알림함 (nova-api `NotificationDto`) */
import type { MemberCard } from '@/features/member';
import type { MemberMode } from '@/shared/api/codes';

export interface AppNotification {
  notificationId: number;
  /** 서버에 종류가 늘어날 수 있어 글자로 받는다 */
  type: string;
  /** 제재·문의·가입 승인 같은 계정 알림은 null */
  mode: MemberMode | null;
  /** 친구·새 소개 알림에만 있다 */
  member: MemberCard | null;
  /** 친구 요청·채팅방·제재·문의 번호 */
  referenceId: number | null;
  read: boolean;
  notifiedAt: string;
}

export interface NotificationPage {
  notifications: AppNotification[];
  unreadCount: number;
  /** 지난 알림을 더 볼 때 쓰는 번호. null 이면 끝 */
  nextBefore: number | null;
}
