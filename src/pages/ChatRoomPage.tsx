/** 채팅방 화면 (`/chats/{roomId}`). 오른쪽 위 메뉴에서 프로필 보기·친구 삭제·신고·차단을 한다 */
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { ChatRoomView, useChatRoom } from '@/features/chat';
import { RelationButtons, useRelationActions } from '@/features/member';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { Icon } from '@/shared/ui/Icon';
import { ListItem } from '@/shared/ui/ListItem';

export default function ChatRoomPage() {
  const { t } = useTranslation('member');
  const router = useRouter();
  const roomId = Number(useLocalSearchParams<{ roomId: string }>().roomId);
  const room = useChatRoom(roomId);
  const actions = useRelationActions();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const goToList = () => router.dismissTo('/chats');
  /** 창을 닫은 다음 동작한다 */
  const select = (action: () => void) => () => {
    setIsMenuOpen(false);
    action();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: room?.member.nickname ?? '',
          headerRight: room && renderMenuButton(() => setIsMenuOpen(true)),
        }}
      />
      <ChatRoomView
        roomId={roomId}
        onLeave={goToList}
        notSendableAction={
          room && (
            <RelationButtons
              userUuid={room.member.userUuid}
              nickname={room.member.nickname}
              mode={room.mode}
              wasFriend
            />
          )
        }
      />
      {room && (
        <BottomSheet
          title={room.member.nickname}
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
        >
          <View className="px-5 pb-2">
            {/* 친구찾기 친구의 프로필은 아직 서버가 보여 주지 않는다 */}
            {room.mode === 'DATING' && (
              <ListItem
                icon="person-circle-outline"
                label={t('chat:room.openProfile')}
                onPress={select(() => router.push(`/members/${room.member.userUuid}`))}
              />
            )}
            {room.sendable && (
              <ListItem
                icon="person-remove-outline"
                label={t('friend.remove')}
                onPress={select(
                  () => void actions.remove(room.member.userUuid, room.member.nickname, room.mode),
                )}
              />
            )}
            <ListItem
              icon="alert-circle-outline"
              label={t('report.title')}
              onPress={select(() =>
                router.push({
                  pathname: '/report/[userUuid]',
                  params: { userUuid: room.member.userUuid, from: 'chat' },
                }),
              )}
            />
            <ListItem
              icon="ban-outline"
              label={t('block.action')}
              onPress={select(
                () => void actions.block(room.member.userUuid, room.member.nickname, goToList),
              )}
            />
          </View>
        </BottomSheet>
      )}
    </>
  );
}

// 라우터가 이 함수를 컴포넌트가 아니라 일반 함수로 부르므로, 훅은 MenuButton 안에서만 쓴다
const renderMenuButton = (onPress: () => void) => () => <MenuButton onPress={onPress} />;

function MenuButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation('chat');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('room.menu')}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center"
    >
      <Icon name="ellipsis-vertical" />
    </Pressable>
  );
}
