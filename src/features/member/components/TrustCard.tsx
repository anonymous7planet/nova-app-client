/** 믿을 수 있는 정보: 사진 확인과 친구 요청에 답한 비율. 보여 줄 것이 없으면 카드도 없다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Card } from '@/shared/ui/Card';
import { Icon } from '@/shared/ui/Icon';
import type { MemberProfile } from '../model/types';

export function TrustCard({ profile }: { profile: MemberProfile }) {
  const { t } = useTranslation('member');
  const rate = profile.answerRate;
  const items = [
    profile.photoReviewed ? t('profile.trust.photoReviewed') : null,
    rate == null ? null : t('profile.trust.answerRate', { rate }),
  ].filter((item): item is string => item !== null);
  if (items.length === 0) return null;
  return (
    <Card title={t('profile.trust.title')}>
      <View className="gap-2">
        {items.map((item) => (
          <View key={item} className="flex-row items-center gap-2">
            <Icon name="checkmark-circle" size={18} className="text-primary" />
            <Text className="flex-1 text-base text-foreground">{item}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
