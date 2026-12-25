import { mockKeyValues, mockSecureValues } from '@/test/mockStorage';
import { tokenInfo } from '@/test/msw/fixtures';
import { tokenStore } from './tokenStore';

describe('tokenStore', () => {
  afterEach(() => jest.useRealTimers());

  it('access token 은 메모리, refresh token 은 암호화 저장소에만 저장한다', () => {
    tokenStore.setTokens(tokenInfo('1'));
    expect(tokenStore.getAccessToken()).toBe('access-1');
    expect(tokenStore.getRefreshToken()).toBe('refresh-1');
    expect([...mockSecureValues.values()].join()).not.toContain('access-1');
    expect([...mockKeyValues.values()].join()).not.toContain('refresh-1');
  });

  it('clear 는 모두 지운다', () => {
    tokenStore.setTokens(tokenInfo('1'));
    tokenStore.clear();
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('access token 만료 임박 여부', () => {
    jest.useFakeTimers();
    tokenStore.setTokens({ ...tokenInfo('1'), expiresIn: 60 });
    expect(tokenStore.isAccessTokenExpiringSoon()).toBe(false);
    jest.advanceTimersByTime(31_000);
    expect(tokenStore.isAccessTokenExpiringSoon()).toBe(true);
  });

  it('refresh token 은 만료 시간이 지나면 사라진다', () => {
    jest.useFakeTimers();
    tokenStore.setTokens({ ...tokenInfo('1'), refreshTokenExpiresIn: 10 });
    jest.advanceTimersByTime(10_001);
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('지운 직후 다시 저장해도 새 토큰이 남는다', () => {
    tokenStore.setTokens(tokenInfo('1'));
    tokenStore.clear();
    tokenStore.setTokens(tokenInfo('2'));
    expect(tokenStore.getRefreshToken()).toBe('refresh-2');
  });
});
