/**
 * 지금 이 화면이 사용자에게 보이는지 (화면이 맨 위에 있고 앱도 앞에 있을 때만 true)
 *
 * 채팅처럼 주기적으로 요청하는 화면이, 보이지 않을 때 배터리와 데이터를 쓰지 않게 한다.
 */
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

export function useScreenActive(): boolean {
  const isFocused = useIsFocused();
  const [isForeground, setIsForeground] = useState(() => AppState.currentState !== 'background');

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setIsForeground(state === 'active');
    });
    return () => subscription.remove();
  }, []);

  return isFocused && isForeground;
}

/**
 * 화면으로 돌아올 때마다 부른다 (처음 열 때는 조회 훅이 알아서 받으므로 부르지 않는다)
 *
 * @example useOnReturn(() => void rooms.refetch());
 */
export function useOnReturn(callback: () => void): void {
  const isActive = useScreenActive();
  const callbackRef = useRef(callback);
  const wasActive = useRef(true);

  useEffect(() => {
    callbackRef.current = callback;
  });
  useEffect(() => {
    if (isActive && !wasActive.current) callbackRef.current();
    wasActive.current = isActive;
  }, [isActive]);
}
