/**
 * 기기 정보 유틸 (nova-api 에 보내는 기기 헤더를 만들 때 쓴다)
 */
import { randomUUID } from 'expo-crypto';
import { Platform } from 'react-native';

/** `X-Device-Type` 값 */
export type DeviceType = 'ANDROID' | 'IOS' | 'WEB';

/** 기기 종류. 앱이 아니면(개발용 브라우저 미리보기) WEB */
export function getDeviceType(): DeviceType {
  if (Platform.OS === 'android') return 'ANDROID';
  if (Platform.OS === 'ios') return 'IOS';
  return 'WEB';
}

/** 운영체제 이름 (nova-api 예: iOS, Android) */
export function getOsType(): string {
  if (Platform.OS === 'android') return 'Android';
  if (Platform.OS === 'ios') return 'iOS';
  return 'Web';
}

/** 운영체제 버전. Android 는 API 레벨(33)이 아니라 사용자가 아는 버전(13)을 준다. 모르면 null */
export function getOsVersion(): string | null {
  if (Platform.OS === 'android') return Platform.constants.Release;
  if (Platform.OS === 'ios') return Platform.Version;
  return null;
}

/**
 * 고유 ID(UUID v4)를 만든다. 앱 엔진(Hermes)에는 `crypto.randomUUID` 가 없어 expo-crypto 를 쓴다.
 *
 * @example generateId() // '6f1c2b9a-...'
 */
export function generateId(): string {
  return randomUUID();
}
