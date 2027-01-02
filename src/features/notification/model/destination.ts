/** 알림 종류마다 아이콘과 눌렀을 때 갈 화면을 정한다 */
import type { Href } from 'expo-router';
import type { IconProps } from '@/shared/ui/Icon';
import type { AppNotification } from './types';

interface NotificationKind {
  icon: IconProps['name'];
  href: (notification: AppNotification) => Href;
}

const KINDS: Record<string, NotificationKind | undefined> = {
  FRIEND_REQUEST_RECEIVED: {
    icon: 'person-add-outline',
    href: () => ({ pathname: '/friends', params: { tab: 'received' } }),
  },
  FRIEND_ACCEPTED: {
    icon: 'heart-outline',
    href: ({ referenceId: id }) => (id === null ? '/chats' : `/chats/${id}`),
  },
  NEW_RECOMMENDATION: {
    icon: 'sparkles-outline',
    href: ({ member }) => (member ? `/members/${member.userUuid}` : '/'),
  },
  SIGNUP_APPROVED: { icon: 'checkmark-circle-outline', href: () => '/approval' },
  SIGNUP_REJECTED: { icon: 'alert-circle-outline', href: () => '/approval' },
  DATING_APPROVED: { icon: 'checkmark-circle-outline', href: () => '/modes' },
  DATING_REJECTED: { icon: 'alert-circle-outline', href: () => '/modes' },
  MATCH_APPROVED: { icon: 'checkmark-circle-outline', href: () => '/modes' },
  MATCH_REJECTED: { icon: 'alert-circle-outline', href: () => '/modes' },
  DATING_ENDING_SOON: { icon: 'time-outline', href: () => '/modes' },
  DATING_AGE_ENDED: { icon: 'information-circle-outline', href: () => '/modes' },
  CHAT_ENDING: {
    icon: 'time-outline',
    href: ({ referenceId: id }) => (id === null ? '/chats' : `/chats/${id}`),
  },
  CHAT_ENDED: {
    icon: 'chatbubble-outline',
    href: ({ referenceId: id }) => (id === null ? '/chats' : `/chats/${id}`),
  },
  /** referenceId 는 접속하지 않은 날 수 */
  INACTIVITY: { icon: 'moon-outline', href: () => '/' },
  SANCTIONED: { icon: 'shield-outline', href: () => '/sanctions' },
  NEW_CHAT: {
    icon: 'chatbubble-outline',
    href: ({ referenceId: id }) => (id === null ? '/chats' : `/chats/${id}`),
  },
  TODAY_RECOMMENDATION: { icon: 'sparkles-outline', href: () => '/' },
  TODAY_SURVEY: { icon: 'help-circle-outline', href: () => '/survey' },
  INQUIRY_ANSWERED: {
    icon: 'chatbox-ellipses-outline',
    href: ({ referenceId: id }) => (id === null ? '/inquiries' : `/inquiries/${id}`),
  },
};

/** 앱이 모르는 종류면 undefined. 나중에 종류가 늘어도 옛 앱은 그 알림만 건너뛴다 */
export function notificationKind({ type }: AppNotification): NotificationKind | undefined {
  return Object.hasOwn(KINDS, type) ? KINDS[type] : undefined;
}
