import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, Text, View } from 'react-native';
import { selectMode } from '@/features/mode';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Icon } from '@/shared/ui/Icon';
import { QueryView } from '@/shared/ui/QueryView';
import { Spinner } from '@/shared/ui/Spinner';
import { cn } from '@/shared/utils/cn';
import { useNotifications } from '../hooks/useNotifications';
import { notificationKind } from '../model/destination';
import type { AppNotification } from '../model/types';

export function NotificationList() {
  const { t } = useTranslation('support');
  const query = useNotifications();

  return (
    <QueryView query={query} inset>
      {({ pages }) => (
        <FlatList
          data={pages.flatMap((page) => page.notifications).filter(notificationKind)}
          keyExtractor={({ notificationId }) => String(notificationId)}
          renderItem={({ item }) => <NotificationRow notification={item} />}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetching) void query.fetchNextPage();
          }}
          ListEmptyComponent={
            query.hasNextPage ? undefined : (
              <EmptyState icon="notifications-off-outline" message={t('notification.empty')} />
            )
          }
          ListFooterComponent={query.isFetchingNextPage ? <Spinner /> : undefined}
          className="bg-background"
          contentContainerClassName="w-full max-w-lg self-center"
        />
      )}
    </QueryView>
  );
}

function NotificationRow({ notification }: { notification: AppNotification }) {
  const { t } = useTranslation('support');
  const router = useRouter();
  const format = useFormatter();
  const kind = notificationKind(notification);
  if (!kind) return null;

  const open = () => {
    // 친구·채팅 화면이 이 알림의 모드로 열리게 한다
    if (notification.mode) selectMode(notification.mode);
    router.push(kind.href(notification));
  };

  return (
    <Pressable
      accessibilityRole="button"
      onPress={open}
      className={cn(
        'min-h-20 flex-row items-center gap-3 border-b border-border px-4 py-3 active:bg-muted',
        !notification.read && 'bg-primary/5',
      )}
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-primary/10">
        <Icon name={kind.icon} size={22} className="text-primary" />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-base text-foreground">
          {t(`notification.type.${notification.type}`, {
            // 탈퇴한 회원처럼 상대 정보가 비어 올 수 있다
            nickname: notification.member?.nickname ?? t('notification.unknownMember'),
            days: notification.referenceId,
          })}
        </Text>
        <Text className="text-xs text-muted-foreground">
          {format.fromNow(notification.notifiedAt)}
        </Text>
      </View>
      {!notification.read && <View className="h-2 w-2 rounded-full bg-danger" />}
    </Pressable>
  );
}
