/**
 * 언어 고르기. 고르면 화면 문구·날짜·API 오류 문구 언어가 함께 바뀐다.
 */
import { useTranslation } from 'react-i18next';
import { changeLanguage, getCurrentLanguage } from '@/shared/i18n';
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES } from '@/shared/i18n/languages';
import { RadioGroup } from './RadioGroup';

const OPTIONS = SUPPORTED_LANGUAGES.map((value) => ({ value, label: LANGUAGE_LABELS[value] }));

export function LanguageSelect() {
  // useTranslation 이 언어 변경 시 다시 그려 주므로 현재 값을 바로 읽는다
  const { t } = useTranslation();
  return (
    <RadioGroup
      label={t('language.label')}
      options={OPTIONS}
      value={getCurrentLanguage()}
      onValueChange={(language) => void changeLanguage(language)}
    />
  );
}
