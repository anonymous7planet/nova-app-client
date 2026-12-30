/**
 * 채팅 신호 연결 (nova-api `docs/api-client-guide.md` "채팅 신호")
 *
 * 웹소켓: 전화를 끊지 않고 들고 있는 것처럼 연결을 유지해, 서버가 먼저 말을 걸 수 있는 방식.
 * 서버는 "이 방에 새 대화가 있다" 는 신호만 보내고, 내용은 기존 API 로 받는다. 앱은 아무것도 보내지 않는다.
 *
 * - 끊기면 1초, 2초, 4초 … 최대 30초 간격으로 다시 연결한다
 * - 로그아웃·정지(4001)면 다시 연결하지 않고 로그인 상태를 확인한다
 * - 같은 기기가 새로 연결함(4002), 채팅할 수 없는 회원(403)이면 다시 연결하지 않는다
 */
import { refreshSession } from '@/shared/api/client';
import { buildCommonHeaders, HEADER } from '@/shared/api/headers';
import { tokenStore } from '@/shared/auth/tokenStore';
import { env } from '@/shared/config/env';

const SOCKET_URL = `${env.apiBaseUrl.replace(/^http/, 'ws').replace(/\/$/, '')}/api/member/v1/chat-socket`;
const FIRST_RETRY_MS = 1_000;
const MAX_RETRY_MS = 30_000;

const CLOSE_LOGGED_OUT = 4001;
const CLOSE_REPLACED = 4002;

export interface ChatSignal {
  /** NEW_MESSAGE 새 대화, READ 읽음 */
  type: 'NEW_MESSAGE' | 'READ';
  roomId: number;
}

export interface ChatSocketListener {
  onConnectedChange: (isConnected: boolean) => void;
  onSignal: (signal: ChatSignal) => void;
}

/** 연결을 시작한다. 돌려받은 함수를 부르면 끊고 다시 연결하지 않는다 */
export function connectChatSocket({ onConnectedChange, onSignal }: ChatSocketListener): () => void {
  let isStopped = false;
  let socket: WebSocket | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let failures = 0;
  /** 이번에 끊긴 뒤 토큰을 이미 새로 받아 봤는지. 401 이 이어질 때 재발급을 되풀이하지 않게 한다 */
  let hasRefreshed = false;

  const retryLater = () => {
    if (isStopped) return;
    const delay = Math.min(FIRST_RETRY_MS * 2 ** failures, MAX_RETRY_MS);
    failures += 1;
    retryTimer = setTimeout(() => void open(), delay);
  };

  /** 서버가 재발급을 거절하면 `refreshSession` 이 로그아웃까지 처리한다 */
  const refreshAndOpen = async () => {
    try {
      await refreshSession();
    } catch {
      retryLater();
      return;
    }
    connect();
  };

  const open = () =>
    // 거절당한 뒤 재발급하지 않도록, 만료가 가까우면 먼저 새 토큰을 받는다
    tokenStore.isAccessTokenExpiringSoon() ? refreshAndOpen() : connect();

  const connect = () => {
    if (isStopped) return;
    const current = createSocket({
      ...buildCommonHeaders(),
      [HEADER.AUTHORIZATION]: `Bearer ${tokenStore.getAccessToken()}`,
    });
    socket = current;
    current.addEventListener('open', () => {
      if (isStopped) {
        current.close();
        return;
      }
      failures = 0;
      hasRefreshed = false;
      onConnectedChange(true);
    });
    current.addEventListener('message', ({ data }) => {
      const signal = parseSignal(data);
      if (signal && !isStopped) onSignal(signal);
    });
    current.addEventListener('close', ({ code, reason }) => {
      if (isStopped) return;
      onConnectedChange(false);
      const status = rejectedStatus(reason);
      if (code === CLOSE_REPLACED || status === 403) return;
      if (code === CLOSE_LOGGED_OUT) {
        // 세션이 끝났으면 재발급이 거절되어 로그인 화면으로 간다
        refreshSession().catch(() => undefined);
      } else if (status === 401 && !hasRefreshed) {
        hasRefreshed = true;
        void refreshAndOpen();
      } else retryLater();
    });
  };

  void open();

  return () => {
    isStopped = true;
    clearTimeout(retryTimer);
    // Android 는 연결 중일 때 끊으라는 요청을 무시한다. 그때는 연결된 다음에 끊는다 (위의 open)
    if (socket?.readyState !== WebSocket.CONNECTING) socket?.close();
    onConnectedChange(false);
  };
}

/** 토큰은 주소에 넣지 않고 헤더로 보낸다. 주소는 서버 기록에 남을 수 있다 */
function createSocket(headers: Record<string, string>): WebSocket {
  // 세 번째 값(헤더)은 React Native 에만 있어 브라우저 기준 타입에는 없다
  const NativeWebSocket = WebSocket as unknown as new (
    url: string,
    protocols: null,
    options: { headers: Record<string, string> },
  ) => WebSocket;
  return new NativeWebSocket(SOCKET_URL, null, { headers });
}

/** 모르는 종류나 잘못된 내용이면 null */
export function parseSignal(data: unknown): ChatSignal | null {
  try {
    const { type, roomId } = JSON.parse(String(data)) as Partial<ChatSignal>;
    const isKnown = type === 'NEW_MESSAGE' || type === 'READ';
    return isKnown && typeof roomId === 'number' ? { type, roomId } : null;
  } catch {
    return null;
  }
}

/**
 * 서버가 연결을 거절한 HTTP 상태. React Native 는 상태를 따로 주지 않고 문구에만 담아 준다.
 * - Android: `Expected HTTP 101 response but was '401 Unauthorized'`
 * - iOS: `Received bad response code from server: 401.`
 */
export function rejectedStatus(reason: string | undefined): number | null {
  const status = /(?:but was '|code from server: )(\d{3})/.exec(reason ?? '')?.[1];
  return status ? Number(status) : null;
}
