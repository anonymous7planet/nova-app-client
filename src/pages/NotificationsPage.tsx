/** 알림 화면 (`/notifications`) */
import { NotificationList } from '@/features/notification';
import { ListScreen } from '@/shared/ui/ListScreen';

export default function NotificationsPage() {
  return (
    <ListScreen>
      <NotificationList />
    </ListScreen>
  );
}
