import { getLocales } from 'expo-localization';
import { localStore } from '@/shared/storage';
import i18n, {
  changeLanguage,
  detectLanguage,
  getCurrentLanguage,
  LANGUAGE_STORAGE_KEY,
  resources,
} from '.';
import { toSupportedLanguage } from './languages';

const setDeviceLanguage = (languageTag: string) =>
  jest
    .mocked(getLocales)
    .mockReturnValue([{ languageTag }] as unknown as ReturnType<typeof getLocales>);

/** 객체의 모든 키 경로를 모은다 ('button.save' 형식) */
function keyPaths(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? keyPaths(value as object, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('i18n', () => {
  it.each([
    ['en-US', 'en'],
    ['ja-JP', 'ja'],
    ['zh-Hans-CN', 'zh'],
    ['zh_TW', 'zh'],
    ['fr-FR', 'ko'],
    [undefined, 'ko'],
  ])('toSupportedLanguage(%s) → %s (게이트웨이 규칙과 같다)', (value, expected) => {
    expect(toSupportedLanguage(value)).toBe(expected);
  });

  it('언어를 바꾸면 번역과 저장값이 바뀐다', async () => {
    await changeLanguage('ja');
    expect(getCurrentLanguage()).toBe('ja');
    expect(i18n.t('button.save')).toBe('保存');
    expect(localStore.get(LANGUAGE_STORAGE_KEY)).toBe('ja');
  });

  it('처음 언어: 고른 언어 → 기기 언어 → 기본 언어', () => {
    setDeviceLanguage('fr-FR');
    expect(detectLanguage('en')).toBe('en');
    setDeviceLanguage('ja-JP');
    expect(detectLanguage('en')).toBe('ja');
    localStore.set(LANGUAGE_STORAGE_KEY, 'zh');
    expect(detectLanguage('en')).toBe('zh');
  });

  // 번역 누락 방지: 모든 언어가 한국어와 같은 키를 가져야 한다
  describe.each(['en', 'ja', 'zh'] as const)('%s 번역 파일', (language) => {
    it.each(['common', 'auth', 'member', 'chat', 'support'] as const)(
      '%s 네임스페이스 키가 한국어와 같다',
      (ns) => {
        expect(keyPaths(resources[language][ns]).toSorted()).toEqual(
          keyPaths(resources.ko[ns]).toSorted(),
        );
      },
    );
  });
});
