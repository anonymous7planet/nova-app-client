import { useTranslation } from 'react-i18next';
import { FlatList, Text, View } from 'react-native';
import { MemberRow } from '@/features/member';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { ChatRoom } from '../model/types';

export interface ChatRoomListProps {
  rooms: readonly ChatRoom[];
  onOpenRoom: (roomId: number) => void;
}

export function ChatRoomList({ rooms, onOpenRoom }: ChatRoomListProps) {
  const { t } = useTranslation('chat');
  const format = useFormatter();

  const preview = ({ lastMessage }: ChatRoom) => {
    if (!lastMessage) return t('room.start');
    return lastMessage.content ?? t('room.photo');
  };

  return (
    <FlatList
      data={rooms}
      keyExtractor={(room) => String(room.roomId)}
      contentContainerClassName="w-full max-w-lg self-center px-4 py-2"
      ListEmptyComponent={<EmptyState icon="chatbubbles-outline" message={t('room.empty')} />}
      renderItem={({ item }) => (
        <MemberRow
          member={item.member}
          description={preview(item)}
          onPress={() => onOpenRoom(item.roomId)}
          right={
            <View className="items-end gap-1">
              <Text className="text-xs text-muted-foreground">
                {format.fromNow(item.lastActiveAt)}
              </Text>
              {item.unreadCount > 0 && (
                <Badge tone="danger" className="self-end">
                  {item.unreadCount > 99 ? '99+' : item.unreadCount}
                </Badge>
              )}
            </View>
          }
        />
      )}
    />
  );
}
