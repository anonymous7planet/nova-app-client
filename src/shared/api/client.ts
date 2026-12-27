/**
 * axios 공통 클라이언트 (모든 API 요청은 이 인스턴스로 보낸다)
 *
 * 인터셉터: Spring 의 Filter 처럼 요청이 나가기 전·응답이 들어온 뒤 공통 작업을 한다.
 *
 * ## 요청 인터셉터
 * 1. 공통 헤더(`headers.ts`)를 붙인다.
 * 2. access token 이 있으면 `Authorization: Bearer ...` 를 붙인다.
 *    없는데 refresh token 은 있으면(연결이 끊긴 채 앱을 연 경우) 먼저 재발급을 받는다.
 *
 * ## 응답 인터셉터 (실패했을 때)
 * 1. `GATEWAY-401-04`(access token 만료) → 토큰 재발급 → **원래 요청을 1번 다시 보낸다**
 *    재발급이 연결 문제로 실패하면 로그인은 그대로 두고 오류만 던진다 (휴대폰은 자주 끊긴다)
 * 2. 재발급 거절·토큰 오류·이용 정지 → 토큰을 지우고 `auth:sessionExpired` 이벤트 발행 (로그인 화면으로)
 * 3. `COMMON-429-00`(요청 과다) + GET 요청 → `Retry-After` 초만큼 기다린 뒤 1번 다시 보낸다 (10초 이하일 때만)
 * 4. 모든 오류는 {@link NovaApiError} 로 바꿔 던진다
 *
 * ⚠️ `COMMON-504-00`(서비스 응답 시간 초과)은 서버에서 처리됐을 수 있으므로 자동으로 다시 보내지 않는다.
 *
 * 화면 코드에서는 이 인스턴스 대신 `http.get/post/...`(`http.ts`)를 쓴다.
 */
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { refreshTokens, REFRESH_PATH } from '@/shared/auth/tokenRefresher';
import { tokenStore } from '@/shared/auth/tokenStore';
import { env } from '@/shared/config/env';
import { eventBus } from '@/shared/lib/eventBus';
import { sleep } from '@/shared/utils/async';
import { ErrorCode, isSessionEndedCode, isTemporaryStatus } from './errorCodes';
import { buildCommonHeaders, HEADER } from './headers';
import { NovaApiError } from './NovaApiError';

/** 요청마다 줄 수 있는 추가 옵션 */
declare module 'axios' {
  interface AxiosRequestConfig {
    /** true 면 Authorization 헤더를 붙이지 않는다 (로그인·가입 등) */
    skipAuth?: boolean;
    /** 내부용: 이미 한 번 재시도한 요청인지 */
    _retried?: boolean;
  }
}

/** 429 자동 재시도를 허용하는 최대 대기 시간 (초) */
const MAX_AUTO_RETRY_AFTER_SECONDS = 10;

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config) => {
  Object.entries(buildCommonHeaders()).forEach(([key, value]) => config.headers.set(key, value));
  // 파일 업로드(FormData)는 JSON 기본 헤더를 지운다.
  // 그대로 두면 axios 가 FormData 를 JSON 문자열로 바꿔 보내고, 지우면 네트워크 모듈이 multipart 경계(boundary)를 붙인다.
  if (config.data instanceof FormData) config.headers.delete('Content-Type');
  if (config.skipAuth) return config;
  if (!tokenStore.getAccessToken() && tokenStore.getRefreshToken()) await refreshSession();
  const token = tokenStore.getAccessToken();
  if (token) config.headers.set(HEADER.AUTHORIZATION, `Bearer ${token}`);
  return config;
});

apiClient.interceptors.response.use(undefined, async (rawError: AxiosError) => {
  const error = NovaApiError.from(rawError);
  const config = rawError.config as InternalAxiosRequestConfig | undefined;

  // 1. access token 만료 → 재발급 후 원래 요청 다시 보내기
  if (
    error.code === ErrorCode.TOKEN_EXPIRED &&
    config &&
    !config._retried &&
    config.url !== REFRESH_PATH
  ) {
    // 만료 응답이 늦게 와서 그사이 다른 요청이 이미 새 토큰을 받았으면, 또 재발급하지 않고 새 토큰으로 다시 보낸다
    const isAlreadyRefreshed =
      config.headers.get(HEADER.AUTHORIZATION) !== `Bearer ${tokenStore.getAccessToken()}`;
    if (!isAlreadyRefreshed) await refreshSession();
    config._retried = true;
    return apiClient.request(config);
  }

  // 2. 다시 로그인해야 하는 오류
  if (isSessionEndedCode(error.code)) {
    expireSession(error.code);
    throw error;
  }

  if (error.code === ErrorCode.APPROVAL_REQUIRED) eventBus.emit('auth:approvalRequired', {});
  if (error.code === ErrorCode.PROFILE_REQUIRED) eventBus.emit('auth:profileRequired', {});

  // 3. 요청 과다 → GET 만 잠시 뒤 1번 재시도
  if (
    error.code === ErrorCode.TOO_MANY_REQUESTS &&
    config &&
    !config._retried &&
    (config.method ?? 'get').toLowerCase() === 'get' &&
    error.retryAfter != null &&
    error.retryAfter <= MAX_AUTO_RETRY_AFTER_SECONDS
  ) {
    config._retried = true;
    await sleep(error.retryAfter * 1000);
    return apiClient.request(config);
  }

  throw error;
});

/** 토큰을 재발급한다. 서버가 거절했을 때만 세션을 끝내고, 연결 문제면 로그인을 유지한 채 오류만 던진다 */
export async function refreshSession(): Promise<void> {
  try {
    await refreshTokens();
  } catch (refreshError) {
    const error = NovaApiError.from(refreshError);
    if (!isTemporaryStatus(error.status)) expireSession(error.code);
    throw error;
  }
}

function expireSession(reason: string) {
  tokenStore.clear();
  eventBus.emit('auth:sessionExpired', { reason });
}
