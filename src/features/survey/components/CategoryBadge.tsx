import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';

/** 설문 분류 이름. 앱이 모르는 분류면 보여 주지 않는다 */
export function CategoryBadge({ category }: { category: string }) {
  const { t } = useTranslation('member');
  const name = t(`survey.category.${category}`, { defaultValue: '' });
  return name ? <Badge>{name}</Badge> : null;
}
