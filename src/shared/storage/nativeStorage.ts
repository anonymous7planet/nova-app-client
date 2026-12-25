/**
 * 기기 저장소 연결 (Android·iOS)
 *
 * - `keyValueStorage`: 일반 값 (언어·테마·사용자 이름). 앱을 지우면 함께 지워진다.
 * - `secureStorage`: 토큰처럼 숨겨야 하는 값. 운영체제가 암호화한다 (Android Keystore·iOS Keychain).
 *
 * 브라우저 미리보기(`npm run web`)에서는 Metro 가 `nativeStorage.web.ts` 를 대신 쓴다.
 */
import * as SecureStore from 'expo-secure-store';
import Storage from 'expo-sqlite/kv-store';
import type { StringStorage } from './storage';

export const keyValueStorage: StringStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => Storage.setItemSync(key, value),
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
};

export const secureStorage: StringStorage = {
  // 빈 문자열은 지운 값이다 (아래 removeItem)
  getItem: (key) => SecureStore.getItem(key) || null,
  setItem: (key, value) => SecureStore.setItem(key, value),
  // 지우기는 비동기 함수뿐이라, 늦게 끝나면 바로 뒤에 저장한 새 토큰까지 지울 수 있다. 그래서 빈 값으로 덮어쓴다
  removeItem: (key) => SecureStore.setItem(key, ''),
};
