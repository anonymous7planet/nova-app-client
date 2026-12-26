/** 채팅방 화면 (`/chats/{roomId}`) */
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { ChatRoomView, useChatRoom } from '@/features/chat';
import { Icon } from '@/shared/ui/Icon';

export default function ChatRoomPage() {
  const router = useRouter();
  const roomId = Number(useLocalSearchParams<{ roomId: string }>().roomId);
  const room = useChatRoom(roomId);

  return (
    <>
      <Stack.Screen
        options={{
          title: room?.member.nickname ?? '',
          // 친구찾기 친구의 프로필은 아직 서버가 보여 주지 않는다
          headerRight:
            room?.mode === 'DATING' ? renderProfileButton(room.member.userUuid) : undefined,
        }}
      />
      <ChatRoomView roomId={roomId} onLeave={() => router.dismissTo('/chats')} />
    </>
  );
}

// 라우터가 이 함수를 컴포넌트가 아니라 일반 함수로 부르므로, 훅은 ProfileButton 안에서만 쓴다
const renderProfileButton = (userUuid: string) => () => <ProfileButton userUuid={userUuid} />;

/** 상단 오른쪽의 상대 프로필 버튼 */
function ProfileButton({ userUuid }: { userUuid: string }) {
  const { t } = useTranslation('chat');
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('room.openProfile')}
      onPress={() => router.push(`/members/${userUuid}`)}
      className="h-12 w-12 items-center justify-center"
    >
      <Icon name="person-circle-outline" />
    </Pressable>
  );
}
