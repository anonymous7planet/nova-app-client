import { create } from 'zustand';

/** 채팅 신호가 연결되어 있는지. 끊겨 있으면 화면이 직접 주기적으로 확인한다 */
export const useChatConnection = create<{ isConnected: boolean }>(() => ({ isConnected: false }));

/**
 * 신호가 연결되어 있어도 가끔 확인하는 간격.
 * 친구 끊기·차단은 신호가 오지 않고, 전파가 끊긴 것을 휴대폰이 늦게 알아차릴 수도 있다.
 */
export const CONNECTED_POLL_MS = 30_000;
