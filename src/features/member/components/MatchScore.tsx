/** "잘 맞는 정도" 막대 (0~100). 매칭 확률이 아니므로 % 를 붙이지 않는다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

export function MatchScore({ score }: { score: number | null }) {
  const { t } = useTranslation('member');
  if (score === null) return null;
  return (
    <View
      accessible
      accessibilityLabel={`${t('card.score')} ${score}`}
      className="flex-row items-center gap-3"
    >
      <Text className="text-sm text-foreground">{t('card.score')}</Text>
      <View className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <View className="h-full rounded-full bg-primary" style={{ width: `${score}%` }} />
      </View>
      <Text className="text-sm font-bold text-primary">{score}</Text>
    </View>
  );
}
