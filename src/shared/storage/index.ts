/**
 * 기기 저장소
 *
 * ⚠️ 토큰은 반드시 `secureStore` 에 저장하고, 비밀번호는 어디에도 저장하지 않는다.
 *
 * @example
 * localStore.set('recentKeywords', ['react', 'spring']);
 * localStore.get<string[]>('recentKeywords'); // ['react', 'spring']
 * localStore.set('draft', form, { ttl: 10 * 60 * 1000 }); // 10분 뒤 만료
 */
import { keyValueStorage, secureStorage } from './nativeStorage';
import { createStorage } from './storage';

/** 일반 저장소 (암호화하지 않음) */
export const localStore = createStorage(keyValueStorage);
/** 암호화 저장소 (토큰) */
export const secureStore = createStorage(secureStorage);

export { keyValueStorage } from './nativeStorage';
export { createStorage, STORAGE_PREFIX, type AppStorage, type StringStorage } from './storage';
