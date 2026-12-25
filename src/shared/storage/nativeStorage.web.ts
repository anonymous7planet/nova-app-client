/**
 * 브라우저 미리보기(`npm run web`)용 저장소. 실제 앱에서는 `nativeStorage.ts` 를 쓴다.
 *
 * 브라우저에는 암호화 저장소가 없어 둘 다 localStorage 를 쓴다. 그래서 웹은 개발 확인용으로만 쓰고 배포하지 않는다.
 */
import type { StringStorage } from './storage';

const browserStorage: StringStorage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
  removeItem: (key) => localStorage.removeItem(key),
};

export const keyValueStorage = browserStorage;
export const secureStorage = browserStorage;
