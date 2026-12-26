/**
 * 모든 테스트 전에 실행되는 설정 (jest.config.js 의 setupFilesAfterEnv)
 *
 * - MSW: 가짜 API 서버를 켜고, 테스트마다 초기화한다
 * - 기기 저장소: 테스트에는 실제 기기가 없으므로 메모리로 바꾼다
 * - 저장소·토큰·언어·안내 창을 테스트마다 초기 상태로 되돌린다
 */
import { configure } from '@testing-library/react-native';
import { tokenStore } from '@/shared/auth/tokenStore';
import i18n from '@/shared/i18n';
import { eventBus } from '@/shared/lib/eventBus';
import { useDialogStore } from '@/shared/ui/dialog/dialogStore';
import { useToastStore } from '@/shared/ui/toast/toastStore';
import { useChatConnection } from '@/features/chat/model/chatConnection';
import { FakeWebSocket } from './fakeWebSocket';
import { mockKeyValues, mockSecureValues } from './mockStorage';
import { server } from './msw/server';

jest.mock('expo-sqlite/kv-store', () => {
  const { mockKeyValues: values } =
    jest.requireActual<typeof import('./mockStorage')>('./mockStorage');
  return {
    __esModule: true,
    default: {
      getItemSync: (key: string) => values.get(key) ?? null,
      setItemSync: (key: string, value: string) => void values.set(key, value),
      removeItemSync: (key: string) => values.delete(key),
    },
  };
});

jest.mock('expo-secure-store', () => {
  const { mockSecureValues: values } =
    jest.requireActual<typeof import('./mockStorage')>('./mockStorage');
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      // 실제 모듈과 같은 키 규칙. 어기면 기기에서만 오류가 나므로 테스트에서도 막는다
      if (!/^[\w.-]+$/.test(key)) throw new Error(`SecureStore 에 쓸 수 없는 키: ${key}`);
      values.set(key, value);
    },
  };
});

jest.mock('expo-crypto', () => ({
  randomUUID: () => globalThis.crypto.randomUUID(),
}));

// 기기 언어. 테스트마다 바꾸려면 `jest.mocked(getLocales).mockReturnValue(...)`
jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageTag: 'ko-KR' }]) }));

jest.mock('react-native-safe-area-context', () => {
  const { default: mock } = jest.requireActual('react-native-safe-area-context/jest/mock');
  return mock;
});

// 캐시가 없는 첫 실행(CI)은 화면을 처음 그릴 때 1초(기본값)를 넘을 수 있다
configure({ asyncUtilTimeout: 5_000 });

beforeAll(async () => {
  // 핸들러가 없는 요청은 오류로 처리한다 (실제 네트워크로 나가지 않게)
  server.listen({ onUnhandledFrame: 'error' });
  await i18n.changeLanguage('ko');
});

// MSW 가 웹소켓을 바꿔 놓은 뒤에 넣는다
beforeEach(() => {
  FakeWebSocket.instances = [];
  Object.assign(globalThis, { WebSocket: FakeWebSocket });
});

afterEach(async () => {
  server.resetHandlers();
  tokenStore.clear();
  eventBus.clear();
  useChatConnection.setState({ isConnected: false });
  useDialogStore.setState({ queue: [] });
  useToastStore.getState().toasts.forEach(({ id }) => useToastStore.getState().dismiss(id));
  mockKeyValues.clear();
  mockSecureValues.clear();
  if (i18n.language !== 'ko') await i18n.changeLanguage('ko');
});

afterAll(() => server.close());
