import { waitFor } from '@testing-library/react-native';
import { tokenStore } from '@/shared/auth/tokenStore';
import { eventBus } from '@/shared/lib/eventBus';
import { FakeWebSocket } from '@/test/fakeWebSocket';
import { tokenInfo } from '@/test/msw/fixtures';
import { replyError } from '@/test/msw/reply';
import { connectChatSocket, parseSignal, rejectedStatus } from './chatSocket';

const REFRESH = '/api/auth/v1/token/refresh';
const ANDROID_401 = "Expected HTTP 101 response but was '401 Unauthorized'";

const onConnectedChange = jest.fn();
const onSignal = jest.fn();
let disconnect: () => void;
const connect = () => {
  disconnect = connectChatSocket({ onConnectedChange, onSignal });
};
const socketCount = () => FakeWebSocket.instances.length;

describe('connectChatSocket', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    tokenStore.setTokens(tokenInfo('1'));
  });
  afterEach(() => {
    disconnect();
    jest.useRealTimers();
  });

  it('토큰을 주소가 아니라 헤더로 보내고, 신호를 전달한다', () => {
    connect();
    const { url, options } = FakeWebSocket.last;
    expect(url).toBe('ws://localhost/api/member/v1/chat-socket');
    expect(options.headers).toMatchObject({
      Authorization: 'Bearer access-1',
      'X-Nova-Secret': 'test-nova-secret',
    });
    FakeWebSocket.last.serverOpens();
    expect(onConnectedChange).toHaveBeenLastCalledWith(true);
    FakeWebSocket.last.serverSends({ type: 'NEW_MESSAGE', roomId: 12 });
    FakeWebSocket.last.serverSends({ type: 'TYPING', roomId: 12 });
    expect(onSignal.mock.calls).toEqual([[{ type: 'NEW_MESSAGE', roomId: 12 }]]);
  });

  it('끊기면 1·2·4초로 늘려 최대 30초마다 다시 연결하고, 연결되면 1초부터 다시 센다', () => {
    jest.useFakeTimers();
    connect();
    for (const seconds of [1, 2, 4, 8, 16, 30, 30]) {
      const before = socketCount();
      FakeWebSocket.last.serverCloses(1006);
      jest.advanceTimersByTime(seconds * 1000 - 1);
      expect(socketCount()).toBe(before);
      jest.advanceTimersByTime(1);
      expect(socketCount()).toBe(before + 1);
    }
    FakeWebSocket.last.serverOpens();
    FakeWebSocket.last.serverCloses(1006);
    expect(onConnectedChange).toHaveBeenLastCalledWith(false);
    const before = socketCount();
    jest.advanceTimersByTime(1000);
    expect(socketCount()).toBe(before + 1);
  });

  it('401 이면 토큰을 재발급받아 바로 다시 연결하고, 또 401 이면 재발급하지 않고 기다린다', async () => {
    connect();
    FakeWebSocket.last.serverCloses(1006, ANDROID_401);
    await waitFor(() => expect(socketCount()).toBe(2));
    expect(FakeWebSocket.last.options.headers.Authorization).toBe('Bearer access-refreshed');

    jest.useFakeTimers();
    FakeWebSocket.last.serverCloses(1006, ANDROID_401);
    jest.advanceTimersByTime(1000);
    expect(socketCount()).toBe(3);
  });

  it('만료가 가까운 토큰은 먼저 재발급받고 연결한다', async () => {
    tokenStore.setTokens({ ...tokenInfo('old'), expiresIn: 10 });
    connect();
    await waitFor(() => expect(socketCount()).toBe(1));
    expect(FakeWebSocket.last.options.headers.Authorization).toBe('Bearer access-refreshed');
  });

  it('4001 이면 다시 연결하지 않고, 세션이 끝났으면 로그아웃을 알린다', async () => {
    replyError('post', REFRESH, 401, { code: 'AUTH-401-03' });
    const onExpired = jest.fn();
    eventBus.on('auth:sessionExpired', onExpired);
    connect();
    FakeWebSocket.last.serverOpens();
    FakeWebSocket.last.serverCloses(4001, 'logged out');
    await waitFor(() => expect(onExpired).toHaveBeenCalledTimes(1));
    expect(socketCount()).toBe(1);
  });

  it.each([
    ['같은 기기가 새로 연결함', 4002, 'replaced'],
    ['채팅할 수 없는 회원', 1006, 'Received bad response code from server: 403.'],
  ])('%s: 다시 연결하지 않는다', (_name, code, reason) => {
    jest.useFakeTimers();
    connect();
    FakeWebSocket.last.serverCloses(code, reason);
    jest.advanceTimersByTime(60_000);
    expect(socketCount()).toBe(1);
  });

  it('그만두면 끊고, 예약된 재연결도 하지 않는다', () => {
    jest.useFakeTimers();
    connect();
    const socket = FakeWebSocket.last;
    socket.serverOpens();
    disconnect();
    expect(socket.close).toHaveBeenCalledTimes(1);
    expect(onConnectedChange).toHaveBeenLastCalledWith(false);

    connect();
    FakeWebSocket.last.serverCloses(1006);
    disconnect();
    jest.advanceTimersByTime(60_000);
    expect(socketCount()).toBe(2);
  });

  it('연결 중에 그만두면 연결된 다음에 끊는다', () => {
    connect();
    const socket = FakeWebSocket.last;
    disconnect();
    expect(socket.close).not.toHaveBeenCalled();
    socket.serverOpens();
    expect(socket.close).toHaveBeenCalledTimes(1);
    expect(onConnectedChange).not.toHaveBeenCalledWith(true);
  });
});

it.each(['{', 'null', '{"type":"NEW_MESSAGE"}', '{"type":"OTHER","roomId":1}'])(
  'parseSignal: %s 는 무시한다',
  (data) => expect(parseSignal(data)).toBeNull(),
);

it.each([
  [ANDROID_401, 401],
  ['Received bad response code from server: 429.', 429],
  ['failed to connect to /192.168.0.10 (port 8080) after 10000ms', null],
  [undefined, null],
])('rejectedStatus: %s → %s', (reason, status) => expect(rejectedStatus(reason)).toBe(status));
