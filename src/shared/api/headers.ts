/**
 * 모든 API 요청에 붙이는 공통 헤더
 *
 * nova-api `docs/api-client-guide.md` 1장 기준.
 *
 * | 헤더 | 값 |
 * |---|---|
 * | X-Nova-Secret | 앱 구분 값 (env.novaSecret) |
 * | X-Device-Id | 앱을 설치할 때마다 만드는 기기 ID |
 * | X-Device-Type | ANDROID \| IOS \| WEB |
 * | X-Os-Type | Android, iOS … |
 * | X-Os-Version | 운영체제 버전 (알 수 있을 때만) |
 * | X-App-Version | app.config.ts 의 version |
 * | Accept-Language | 현재 언어 (ko·en·ja·zh) |
 *
 * `Authorization` 은 인터셉터(`client.ts`)가 따로 붙인다.
 */
import { getDeviceId } from '@/shared/auth/deviceId';
import { env } from '@/shared/config/env';
import { getCurrentLanguage } from '@/shared/i18n';
import { getDeviceType, getOsType, getOsVersion } from '@/shared/utils/device';

export const HEADER = {
  NOVA_SECRET: 'X-Nova-Secret',
  DEVICE_ID: 'X-Device-Id',
  DEVICE_TYPE: 'X-Device-Type',
  OS_TYPE: 'X-Os-Type',
  OS_VERSION: 'X-Os-Version',
  APP_VERSION: 'X-App-Version',
  ACCEPT_LANGUAGE: 'Accept-Language',
  AUTHORIZATION: 'Authorization',
  TRACE_ID: 'X-Trace-Id',
  RETRY_AFTER: 'Retry-After',
} as const;

/** 공통 헤더를 만든다 (요청할 때마다 현재 언어를 다시 읽는다) */
export function buildCommonHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    [HEADER.DEVICE_ID]: getDeviceId(),
    [HEADER.DEVICE_TYPE]: getDeviceType(),
    [HEADER.OS_TYPE]: getOsType(),
    [HEADER.APP_VERSION]: env.appVersion,
    [HEADER.ACCEPT_LANGUAGE]: getCurrentLanguage(),
  };
  const osVersion = getOsVersion();
  if (osVersion) headers[HEADER.OS_VERSION] = osVersion;
  if (env.novaSecret) headers[HEADER.NOVA_SECRET] = env.novaSecret;
  return headers;
}
