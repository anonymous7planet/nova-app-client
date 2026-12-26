/**
 * 국기로 언어 고르기. 고르면 화면 문구·날짜·API 오류 문구 언어가 함께 바뀐다.
 *
 * 국기 이모지는 기기마다 모양이 다르거나 글자로 나와서 그림 파일을 쓴다.
 */
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { changeLanguage, getCurrentLanguage } from '@/shared/i18n';
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, type Language } from '@/shared/i18n/languages';
import { IconChoice } from './IconChoice';

const FLAGS: Record<Language, number> = {
  ko: require('@/assets/images/flags/ko.png'),
  en: require('@/assets/images/flags/en.png'),
  ja: require('@/assets/images/flags/ja.png'),
  zh: require('@/assets/images/flags/zh.png'),
};
const FLAG_SIZE = 36;

const OPTIONS = SUPPORTED_LANGUAGES.map((value) => ({
  value,
  label: LANGUAGE_LABELS[value],
  icon: (
    <Image
      source={FLAGS[value]}
      accessible={false}
      style={{ width: FLAG_SIZE, height: FLAG_SIZE, borderRadius: FLAG_SIZE / 2 }}
    />
  ),
}));

export function LanguageSelect() {
  // useTranslation 이 언어 변경 시 다시 그려 주므로 현재 값을 바로 읽는다
  const { t } = useTranslation();
  return (
    <IconChoice
      label={t('language.label')}
      options={OPTIONS}
      value={getCurrentLanguage()}
      onValueChange={(language) => void changeLanguage(language)}
    />
  );
}
