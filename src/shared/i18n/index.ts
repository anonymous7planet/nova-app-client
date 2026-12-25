/**
 * 다국어(i18n) 설정 — i18next + react-i18next
 *
 * 비유: Spring 의 `MessageSource` + `messages_ko.properties` 와 같다.
 * - 번역 파일: `src/shared/i18n/locales/{언어}/{네임스페이스}.json`
 * - 네임스페이스: 파일 하나 = 기능 하나 (common, auth …). 새 기능은 4개 언어에 JSON 을 추가하고 아래 `resources` 에 넣는다.
 * - 번역은 모두 앱에 들어 있어 연결이 끊겨도 언어를 바꿀 수 있다.
 * - 언어 결정 순서: ① 사용자가 고른 언어 → ② 기기 언어 → ③ 기본 언어(`EXPO_PUBLIC_DEFAULT_LANGUAGE`, 없으면 ko)
 * - 고른 언어는 API 요청의 `Accept-Language` 헤더로도 보내 서버 오류 문구도 같은 언어로 받는다.
 *
 * @example
 * const { t } = useTranslation();          // common 네임스페이스
 * t('button.save')                         // '저장'
 * const { t } = useTranslation('auth');
 * t('login.title')                         // '로그인'
 */
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { env } from '@/shared/config/env';
import { localStore } from '@/shared/storage';
import { setDateLocale } from '@/shared/utils/date';
import { SUPPORTED_LANGUAGES, toSupportedLanguage, type Language } from './languages';
import enAuth from './locales/en/auth.json';
import enChat from './locales/en/chat.json';
import enCommon from './locales/en/common.json';
import enMember from './locales/en/member.json';
import enSupport from './locales/en/support.json';
import jaAuth from './locales/ja/auth.json';
import jaChat from './locales/ja/chat.json';
import jaCommon from './locales/ja/common.json';
import jaMember from './locales/ja/member.json';
import jaSupport from './locales/ja/support.json';
import koAuth from './locales/ko/auth.json';
import koChat from './locales/ko/chat.json';
import koCommon from './locales/ko/common.json';
import koMember from './locales/ko/member.json';
import koSupport from './locales/ko/support.json';
import zhAuth from './locales/zh/auth.json';
import zhChat from './locales/zh/chat.json';
import zhCommon from './locales/zh/common.json';
import zhMember from './locales/zh/member.json';
import zhSupport from './locales/zh/support.json';

export const resources = {
  ko: { common: koCommon, auth: koAuth, member: koMember, chat: koChat, support: koSupport },
  en: { common: enCommon, auth: enAuth, member: enMember, chat: enChat, support: enSupport },
  ja: { common: jaCommon, auth: jaAuth, member: jaMember, chat: jaChat, support: jaSupport },
  zh: { common: zhCommon, auth: zhAuth, member: zhMember, chat: zhChat, support: zhSupport },
} satisfies Record<Language, Record<string, object>>;

/** 사용자가 고른 언어를 저장하는 키 */
export const LANGUAGE_STORAGE_KEY = 'language';

/** 처음 보여 줄 언어를 정한다 (고른 언어 → 기기 언어 → 기본 언어) */
export function detectLanguage(defaultLanguage: Language = env.defaultLanguage): Language {
  const saved = localStore.get<string>(LANGUAGE_STORAGE_KEY);
  return toSupportedLanguage(saved ?? getLocales()[0]?.languageTag, defaultLanguage);
}

i18n.on('languageChanged', (language) => {
  setDateLocale(toSupportedLanguage(language, env.defaultLanguage));
});

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: env.defaultLanguage,
  supportedLngs: SUPPORTED_LANGUAGES,
  defaultNS: 'common',
  // 번역이 앱에 들어 있으므로 기다리지 않고 바로 준비한다 (첫 화면에 번역 키가 보이지 않게)
  initAsync: false,
  interpolation: { escapeValue: false }, // 화면은 Text 로만 그리므로 HTML 이스케이프가 필요 없다
  returnNull: false,
});

/** 현재 언어 코드 (ko | en | ja | zh) */
export function getCurrentLanguage(): Language {
  return toSupportedLanguage(i18n.resolvedLanguage ?? i18n.language, env.defaultLanguage);
}

/** 언어를 바꾸고 기기에 저장한다 (앱을 다시 열어도 유지) */
export async function changeLanguage(language: Language): Promise<void> {
  localStore.set(LANGUAGE_STORAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export default i18n;
