/**
 * 환경 변수 모음 (Spring의 `@ConfigurationProperties` 같은 역할)
 *
 * - `process.env` 를 코드 곳곳에서 직접 읽지 말고 이 객체만 사용한다.
 * - 앱이 시작할 때 zod 로 값을 검사해, 잘못된 값이면 바로 알 수 있게 한다.
 * - 값은 `.env`, 내 PC 전용 값은 `.env.local`(git 제외)에 둔다. 바꾸면 `npm start` 를 다시 한다.
 *
 * ⚠️ `EXPO_PUBLIC_*` 값은 앱 파일에 그대로 들어가 누구나 꺼내 볼 수 있다. 비밀 값을 넣지 않는다.
 *
 * @example
 * import { env } from '@/shared/config/env';
 * axios.create({ baseURL: env.apiBaseUrl });
 */
import Constants from 'expo-constants';
import { z } from 'zod';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@/shared/i18n/languages';

/** nova-api 게이트웨이의 로컬 포트 */
const LOCAL_GATEWAY_PORT = 8080;

/** `.env` 에 `KEY=` 처럼 비워 둔 값은 없는 값으로 본다 */
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

const envSchema = z.object({
  apiBaseUrl: z.preprocess(emptyToUndefined, z.url().optional()),
  novaSecret: z.string().default(''),
  apiTimeout: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(15_000)),
  defaultLanguage: z.preprocess(
    emptyToUndefined,
    z.enum(SUPPORTED_LANGUAGES).default(DEFAULT_LANGUAGE),
  ),
});

export type EnvSource = Partial<Record<keyof z.input<typeof envSchema>, string>>;

interface EnvContext {
  isDev: boolean;
  /** 개발 서버(Metro) 주소. 예: `192.168.0.10:8081` */
  devServerHost?: string;
}

/**
 * 환경 값을 검사해 설정 객체를 만든다.
 *
 * 개발 중에 API 주소를 비워 두면 **개발 서버를 띄운 PC의 8080 포트**를 쓴다.
 * 휴대폰에서 `localhost` 는 PC가 아니라 휴대폰 자신이라 그대로 쓸 수 없기 때문이다.
 *
 * @throws 값 형식이 틀리거나, 배포용 앱에 https API 주소가 없으면
 *
 * @example
 * createEnv({}, { isDev: true, devServerHost: '192.168.0.10:8081' }).apiBaseUrl;
 * // 'http://192.168.0.10:8080'
 */
export function createEnv(source: EnvSource, { isDev, devServerHost }: EnvContext) {
  const { apiBaseUrl, ...rest } = envSchema.parse(source);
  if (!isDev && !apiBaseUrl?.startsWith('https://')) {
    throw new Error('배포용 앱에는 https 로 시작하는 EXPO_PUBLIC_API_BASE_URL 이 필요합니다.');
  }
  const devHost = devServerHost?.split(':')[0] || 'localhost';
  return Object.freeze({
    ...rest,
    apiBaseUrl: apiBaseUrl ?? `http://${devHost}:${LOCAL_GATEWAY_PORT}`,
    appName: Constants.expoConfig?.name ?? 'Nova',
    appVersion: Constants.expoConfig?.version ?? '0.0.0',
    isDev,
  });
}

/** 앱 전체에서 쓰는 설정 값 (읽기 전용) */
export const env = createEnv(
  {
    // Expo 는 `process.env.이름` 을 글자 그대로 찾아 값으로 바꾼다. 구조 분해나 변수로 읽으면 값이 들어가지 않는다
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    novaSecret: process.env.EXPO_PUBLIC_NOVA_SECRET,
    apiTimeout: process.env.EXPO_PUBLIC_API_TIMEOUT,
    defaultLanguage: process.env.EXPO_PUBLIC_DEFAULT_LANGUAGE,
  },
  { isDev: __DEV__, devServerHost: Constants.expoConfig?.hostUri },
);

export type Env = ReturnType<typeof createEnv>;
