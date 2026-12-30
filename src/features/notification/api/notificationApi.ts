import { http } from '@/shared/api/http';
import type { NotificationPage } from '../model/types';

const NOTIFICATIONS = '/api/member/v1/notifications';

export const notificationApi = {
  list: (before?: number) =>
    http.get<NotificationPage>(NOTIFICATIONS, { params: { before, size: 20 } }),
  /** 이 번호까지 모두 읽음. 하나만 읽음 처리하는 기능은 없다 */
  read: (notificationId: number) => http.post(`${NOTIFICATIONS}/read`, { notificationId }),
};
