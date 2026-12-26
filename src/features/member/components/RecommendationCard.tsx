/** 오늘 소개된 회원 카드. 큰 사진 위에 이름을 얹고, 누르면 프로필로 간다 */
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Badge } from '@/shared/ui/Badge';
import { Icon } from '@/shared/ui/Icon';
import type { MemberCard } from '../model/types';
import { MatchScore } from './MatchScore';
import { SimilarCategories } from './SimilarCategories';

export interface RecommendationCardProps {
  member: MemberCard;
  onPress: () => void;
}

export function RecommendationCard({ member, onPress }: RecommendationCardProps) {
  const { t } = useTranslation('member');
  const { labelOf } = useEnumCodes('hobby');
  const hobbies = member.commonHobbies ?? [];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('card.open', { nickname: member.nickname, age: member.age })}
      onPress={onPress}
      className="overflow-hidden rounded-3xl border border-border bg-card active:opacity-90"
    >
      <View>
        <AuthImage
          url={member.mainImage?.url}
          label={t('card.photo', { nickname: member.nickname })}
          className="h-80 w-full"
        />
        <View className="absolute inset-x-0 bottom-0 bg-black/50 px-5 py-4">
          <Text className="text-2xl font-bold text-white">
            {member.nickname} <Text className="text-lg font-normal">{member.age}</Text>
          </Text>
          {member.city && (
            <View className="mt-0.5 flex-row items-center gap-1">
              <Icon name="location-outline" size={14} className="text-white" />
              <Text className="text-sm text-white">{member.city}</Text>
            </View>
          )}
        </View>
      </View>
      <View className="gap-3 p-5">
        <MatchScore score={member.score} />
        <SimilarCategories categories={member.similarCategories} />
        {hobbies.length > 0 && (
          <View className="gap-2">
            <Text className="text-xs text-muted-foreground">{t('card.commonHobbies')}</Text>
            <View className="flex-row flex-wrap gap-1.5">
              {hobbies.map((hobby) => (
                <Badge key={hobby}>{labelOf(hobby)}</Badge>
              ))}
            </View>
          </View>
        )}
      </View>
    </Pressable>
  );
}
