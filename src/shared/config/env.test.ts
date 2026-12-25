import { createEnv } from './env';

const dev = { isDev: true, devServerHost: '192.168.0.10:8081' };
const production = { isDev: false };

describe('createEnv', () => {
  it('개발 중에 API 주소를 비우면 개발 서버 PC의 8080 포트를 쓴다', () => {
    expect(createEnv({ apiBaseUrl: '' }, dev).apiBaseUrl).toBe('http://192.168.0.10:8080');
    expect(createEnv({}, { isDev: true }).apiBaseUrl).toBe('http://localhost:8080');
  });

  it('API 주소를 적으면 그 주소를 쓴다', () => {
    const env = createEnv({ apiBaseUrl: 'https://api.example.com' }, production);
    expect(env.apiBaseUrl).toBe('https://api.example.com');
  });

  it.each([undefined, '', 'http://api.example.com'])(
    '배포용 앱의 API 주소가 https 가 아니면(%s) 오류를 낸다',
    (apiBaseUrl) => {
      expect(() => createEnv({ apiBaseUrl }, production)).toThrow('https');
    },
  );

  it('빈 값이면 기본값을 쓰고, 숫자는 숫자로 바꾼다', () => {
    expect(createEnv({ apiTimeout: '', defaultLanguage: '' }, dev)).toMatchObject({
      apiTimeout: 15_000,
      defaultLanguage: 'ko',
    });
    expect(createEnv({ apiTimeout: '20000' }, dev).apiTimeout).toBe(20_000);
  });

  it('지원하지 않는 언어나 숫자가 아닌 제한 시간이면 오류를 낸다', () => {
    expect(() => createEnv({ defaultLanguage: 'fr' }, dev)).toThrow(/defaultLanguage/);
    expect(() => createEnv({ apiTimeout: 'abc' }, dev)).toThrow(/apiTimeout/);
  });
});
