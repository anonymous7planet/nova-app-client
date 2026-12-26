/** 맞선 설문에서 나와 생각이 비슷한 분류. 상대가 고른 답은 서버가 알려 주지 않는다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Badge } from '@/shared/ui/Badge';

export function SimilarCategories({ categories }: { categories: readonly string[] | null }) {
  const { t } = useTranslation('member');
  // 앱이 모르는 분류는 이름이 없어 뺀다
  const names = (categories ?? [])
    .map((category) => t(`survey.category.${category}`, { defaultValue: '' }))
    .filter(Boolean);
  if (names.length === 0) return null;
  return (
    <View className="gap-2">
      <Text className="text-xs text-muted-foreground">{t('card.similarThoughts')}</Text>
      <View className="flex-row flex-wrap gap-1.5">
        {names.map((name) => (
          <Badge key={name}>{name}</Badge>
        ))}
      </View>
    </View>
  );
}
