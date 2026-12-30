/** 채팅 목록 화면 (`/chats`). 고른 모드의 대화만 보여 준다 */
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { ApprovalGate } from '@/features/account';
import { ChatRoomList, countUnread, useChatRooms } from '@/features/chat';
import { ModeSwitch, useModeView, type ModeView } from '@/features/mode';
import { useOnReturn, useScreenActive } from '@/shared/hooks/useScreenActive';
import { PageLoading } from '@/shared/ui/PageLoading';
import { QueryView } from '@/shared/ui/QueryView';

export default function ChatsPage() {
  return (
    <ApprovalGate>
      <ChatRooms />
    </ApprovalGate>
  );
}

function ChatRooms() {
  const view = useModeView();
  return view ? <ModeChatRooms {...view} /> : <PageLoading />;
}

function ModeChatRooms({ mode, otherMode, isSwitchable }: ModeView) {
  const router = useRouter();
  const isWatching = useScreenActive();
  const rooms = useChatRooms(mode, { isWatching });
  const otherRooms = useChatRooms(otherMode, { enabled: isSwitchable, isWatching });
  useOnReturn(() => {
    void rooms.refetch();
    if (isSwitchable) void otherRooms.refetch();
  });

  return (
    <View className="flex-1">
      {isSwitchable && (
        <View className="w-full max-w-lg self-center px-4 pt-4">
          <ModeSwitch mode={mode} hasNewInOther={countUnread(otherRooms.data) > 0} />
        </View>
      )}
      <QueryView query={rooms} inset>
        {(list) => (
          <ChatRoomList
            mode={mode}
            rooms={list}
            onOpenRoom={(roomId) => router.push(`/chats/${roomId}`)}
          />
        )}
      </QueryView>
    </View>
  );
}
