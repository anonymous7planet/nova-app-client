/**
 * 앱을 보고 있는 동안 채팅 신호 연결을 하나 유지하고, 신호가 오면 바뀐 것만 다시 받는다.
 *
 * 브라우저는 웹소켓에 헤더를 붙일 수 없어, 앱의 웹 버전은 연결하지 않고 주기적으로 확인한다.
 */
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { connectChatSocket, type ChatSignal } from '../api/chatSocket';
import { useChatConnection } from '../model/chatConnection';
import { CHAT_ROOMS_KEY } from './useChatRooms';
import { CHAT_POLL_KEY } from './useConversation';

export function useChatSignals(isEnabled: boolean): void {
  const queryClient = useQueryClient();
  const isInBackground = useIsInBackground();
  const shouldConnect = isEnabled && !isInBackground && Platform.OS !== 'web';

  useEffect(() => {
    if (!shouldConnect) return;
    const refreshRooms = () => queryClient.invalidateQueries({ queryKey: CHAT_ROOMS_KEY });

    const onConnectedChange = (isConnected: boolean) => {
      useChatConnection.setState({ isConnected });
      if (!isConnected) return;
      // 끊겨 있던 동안 놓친 신호가 있을 수 있다
      void refreshRooms();
      void queryClient.invalidateQueries({ queryKey: CHAT_POLL_KEY });
    };
    const onSignal = ({ roomId }: ChatSignal) => {
      const pollKey = [...CHAT_POLL_KEY, roomId];
      const isWatching = queryClient.getQueryCache().find({ queryKey: pollKey })?.isActive();
      // 보고 있는 방은 새 대화를 읽음 처리한 다음 목록도 다시 받는다 (`useConversation`)
      if (isWatching) void queryClient.invalidateQueries({ queryKey: pollKey });
      else void refreshRooms();
    };
    return connectChatSocket({ onConnectedChange, onSignal });
  }, [shouldConnect, queryClient]);
}

/** iOS 는 알림 센터를 내리기만 해도 `inactive` 가 되므로, 완전히 뒤로 갔을 때만 true */
function useIsInBackground(): boolean {
  const [isInBackground, setIsInBackground] = useState(
    () => AppState.currentState === 'background',
  );
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setIsInBackground(state === 'background'),
    );
    return () => subscription.remove();
  }, []);
  return isInBackground;
}
