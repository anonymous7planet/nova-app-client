/** 이용 제한 규칙. 제재가 없어도 보여 준다 */
import { useTranslation } from 'react-i18next';
import { Notice } from '@/shared/ui/Notice';

const RULES = ['suspension', 'deposit', 'otherModes', 'severe'] as const;

export function SanctionRules() {
  const { t } = useTranslation('member');
  return (
    <Notice
      title={t('sanction.rules.title')}
      items={RULES.map((rule) => t(`sanction.rules.${rule}`))}
    />
  );
}
