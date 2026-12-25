/** 채팅 목록 화면 (`/chats`) */
import { useRouter } from 'expo-router';
import { ApprovalGate } from '@/features/account';
import { ChatRoomList, useChatRooms } from '@/features/chat';
import { useOnReturn, useScreenActive } from '@/shared/hooks/useScreenActive';
import { QueryView } from '@/shared/ui/QueryView';

export default function ChatsPage() {
  return (
    <ApprovalGate>
      <ChatRooms />
    </ApprovalGate>
  );
}

function ChatRooms() {
  const router = useRouter();
  const rooms = useChatRooms({ isWatching: useScreenActive() });
  useOnReturn(() => void rooms.refetch());

  return (
    <QueryView query={rooms}>
      {(list) => (
        <ChatRoomList rooms={list} onOpenRoom={(roomId) => router.push(`/chats/${roomId}`)} />
      )}
    </QueryView>
  );
}
