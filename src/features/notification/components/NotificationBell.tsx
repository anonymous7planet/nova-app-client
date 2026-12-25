/** 상단 종 버튼 + 안 읽은 알림 수. 화면으로 돌아올 때마다 다시 센다 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { Badge } from '@/shared/ui/Badge';
import { Icon } from '@/shared/ui/Icon';
import { useUnreadNotifications } from '../hooks/useNotifications';

export function NotificationBell() {
  const { t } = useTranslation('support');
  const router = useRouter();
  const { data: count = 0, refetch } = useUnreadNotifications();
  useOnReturn(() => void refetch());

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        count > 0 ? t('notification.bellUnread', { count }) : t('notification.title')
      }
      onPress={() => router.push('/notifications')}
      className="h-12 w-12 items-center justify-center"
    >
      <Icon name="notifications-outline" />
      {count > 0 && (
        <Badge tone="danger" className="absolute right-0.5 top-1 px-1.5">
          {count > 99 ? '99+' : count}
        </Badge>
      )}
    </Pressable>
  );
}
