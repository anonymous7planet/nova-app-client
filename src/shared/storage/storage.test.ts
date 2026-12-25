import { mockKeyValues } from '@/test/mockStorage';
import { createStorage, localStore, STORAGE_PREFIX, type StringStorage } from '.';

describe('storage', () => {
  afterEach(() => jest.useRealTimers());

  it('객체를 JSON 으로 저장·복원하고 접두사를 붙인다', () => {
    localStore.set('user', { name: '홍길동' });
    expect(localStore.get('user')).toEqual({ name: '홍길동' });
    expect(mockKeyValues.has(`${STORAGE_PREFIX}user`)).toBe(true);
  });

  it('없는 키는 null', () => {
    expect(localStore.get('none')).toBeNull();
  });

  it('ttl 이 지나면 null 을 돌려주고 지운다', () => {
    jest.useFakeTimers();
    localStore.set('temp', 1, { ttl: 1000 });
    expect(localStore.get('temp')).toBe(1);
    jest.advanceTimersByTime(1000);
    expect(localStore.get('temp')).toBeNull();
    expect(mockKeyValues.has(`${STORAGE_PREFIX}temp`)).toBe(false);
  });

  it('깨진 JSON 은 null', () => {
    mockKeyValues.set(`${STORAGE_PREFIX}broken`, '{not json');
    expect(localStore.get('broken')).toBeNull();
  });

  it('기기에 저장하지 못하면 옛 값 대신 메모리에 둔 새 값을 읽는다', () => {
    const readOnly: StringStorage = {
      getItem: () => JSON.stringify({ value: 'old' }),
      setItem: () => {
        throw new Error('저장 공간 부족');
      },
      removeItem: () => {},
    };
    const storage = createStorage(readOnly);
    expect(storage.get('k')).toBe('old');
    storage.set('k', 'new');
    expect(storage.get('k')).toBe('new');
  });
});
