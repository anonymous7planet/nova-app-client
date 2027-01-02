/** 채팅방 화면 내용: 대화 목록 + 입력칸 */
import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, KeyboardAvoidingView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useScreenActive } from '@/shared/hooks/useScreenActive';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ImageViewer } from '@/shared/ui/ImageViewer';
import { QueryView } from '@/shared/ui/QueryView';
import { Spinner } from '@/shared/ui/Spinner';
import { useConversation } from '../hooks/useConversation';
import { toMessageItems, type Conversation } from '../model/conversation';
import { MessageBubble } from './MessageBubble';
import { MessageComposer } from './MessageComposer';

/** 상단 바 높이. 키보드가 올라올 때 입력칸이 정확히 키보드 위에 오게 한다 */
const HEADER_HEIGHT = 56;

export interface ChatRoomViewProps {
  roomId: number;
  onLeave: () => void;
  /** 친구가 아니어서 보낼 수 없을 때 안내 아래에 둘 버튼 */
  notSendableAction?: ReactNode;
}

export function ChatRoomView({ roomId, onLeave, notSendableAction }: ChatRoomViewProps) {
  const { t } = useTranslation('chat');
  const insets = useSafeAreaInsets();
  const isActive = useScreenActive();
  const chat = useConversation(roomId, isActive);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  if (chat.isRoomGone) {
    return (
      <EmptyState
        icon="chatbubble-ellipses-outline"
        message={t('room.gone')}
        action={<Button onPress={onLeave}>{t('room.backToList')}</Button>}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={insets.top + HEADER_HEIGHT}
      className="flex-1 bg-background"
      style={{ paddingBottom: insets.bottom }}
    >
      <QueryView query={chat.conversation}>
        {(conversation) => (
          <>
            <MessageList
              conversation={conversation}
              onLoadOlder={chat.loadOlder}
              isLoadingOlder={chat.isLoadingOlder}
              onOpenImage={setImageUrl}
            />
            {conversation.sendable && <TurnNotice conversation={conversation} />}
            {conversation.sendable ? (
              <MessageComposer
                onSend={chat.send.mutateAsync}
                onSendImage={(image) => chat.sendImage.mutate(image)}
                isSending={chat.send.isPending || chat.sendImage.isPending}
              />
            ) : (
              <View className="gap-3 border-t border-border bg-muted p-4">
                <Text className="text-center text-sm text-muted-foreground">
                  {t('room.notSendable')}
                </Text>
                {notSendableAction && <View className="flex-row gap-2">{notSendableAction}</View>}
              </View>
            )}
          </>
        )}
      </QueryView>
      <ImageViewer url={imageUrl} label={t('message.photo')} onClose={() => setImageUrl(null)} />
    </KeyboardAvoidingView>
  );
}

/** 내 차례와 대화가 끝나는 시각. 둘 다 없으면(친구찾기 등) 자리를 차지하지 않는다 */
function TurnNotice({ conversation: { endsAt, myTurn } }: { conversation: Conversation }) {
  const { t } = useTranslation('chat');
  const format = useFormatter();
  if (!endsAt && !myTurn) return null;

  return (
    <View className="items-center gap-0.5 border-t border-border bg-primary/5 px-4 py-2">
      {myTurn && <Text className="text-sm font-semibold text-primary">{t('room.myTurn')}</Text>}
      {endsAt && (
        <Text className="text-center text-xs text-muted-foreground">
          {t('room.endsAt', { date: format.dateTime(endsAt) })}
        </Text>
      )}
    </View>
  );
}

interface MessageListProps {
  conversation: Conversation;
  onLoadOlder: () => void;
  isLoadingOlder: boolean;
  onOpenImage: (url: string) => void;
}

function MessageList({ conversation, onLoadOlder, isLoadingOlder, onOpenImage }: MessageListProps) {
  const { t } = useTranslation('chat');
  const items = useMemo(() => toMessageItems(conversation), [conversation]);

  if (items.length === 0) {
    return (
      <View className="flex-1 justify-center">
        <EmptyState icon="chatbubble-outline" message={t('room.firstMessage')} />
      </View>
    );
  }
  return (
    <FlatList
      // 최근 대화가 아래에 붙어 있고, 위로 올리면 지난 대화를 더 받는다
      inverted
      data={items}
      keyExtractor={({ message }) => String(message.messageId)}
      renderItem={({ item }) => <MessageBubble item={item} onOpenImage={onOpenImage} />}
      onEndReached={onLoadOlder}
      onEndReachedThreshold={0.3}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={isLoadingOlder ? <Spinner /> : undefined}
      className="flex-1"
      contentContainerClassName="w-full max-w-lg self-center px-4 py-3"
    />
  );
}
