/**
 * 값을 JSON 으로 저장·복원하는 저장소 도우미
 *
 * - 키 앞에 접두사를 붙인다.
 * - 만료 시간(ttl)을 줄 수 있다. 만료되면 읽을 때 자동으로 지운다.
 * - 기기 저장소를 쓸 수 없으면(용량 부족 등) 메모리에 저장한다. 앱을 끄면 사라진다.
 */

/** 문자열만 저장하는 실제 저장소 (기기 저장소, 브라우저 localStorage) */
export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface StoredValue<T> {
  value: T;
  /** 만료 시각 (ms). 없으면 만료 없음 */
  expiresAt?: number;
}

export interface SetOptions {
  /** 만료까지 남은 시간 (ms) */
  ttl?: number;
}

export interface AppStorage {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T, options?: SetOptions): void;
  remove(key: string): void;
}

/** 키 접두사. SecureStore 키에는 영문·숫자·`.`·`-`·`_` 만 쓸 수 있어 `:` 대신 `.` 을 쓴다 */
export const STORAGE_PREFIX = 'nova-app.';

export function createStorage(storage: StringStorage, prefix = STORAGE_PREFIX): AppStorage {
  // 기기에 저장하지 못한 값만 들어 있다. 기기에 남은 옛 값보다 새 값이므로 먼저 읽는다
  const memory = new Map<string, string>();

  const read = (key: string) => memory.get(key) ?? safe(() => storage.getItem(key), null);
  const write = (key: string, value: string) => {
    const saved = safe(() => {
      storage.setItem(key, value);
      return true;
    }, false);
    if (saved) memory.delete(key);
    else memory.set(key, value);
  };
  const erase = (key: string) => {
    memory.delete(key);
    safe(() => storage.removeItem(key), undefined);
  };

  return {
    get<T>(key: string): T | null {
      const raw = read(prefix + key);
      if (raw == null) return null;
      try {
        const stored = JSON.parse(raw) as StoredValue<T>;
        if (stored.expiresAt != null && stored.expiresAt <= Date.now()) {
          erase(prefix + key);
          return null;
        }
        return stored.value;
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T, options?: SetOptions): void {
      const stored: StoredValue<T> = { value };
      if (options?.ttl != null) stored.expiresAt = Date.now() + options.ttl;
      write(prefix + key, JSON.stringify(stored));
    },
    remove(key: string): void {
      erase(prefix + key);
    },
  };
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}
