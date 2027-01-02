/** 오늘 소개된 회원 카드. 큰 사진 위에 이름을 얹고, 누르면 프로필로 간다 */
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Badge } from '@/shared/ui/Badge';
import { Icon } from '@/shared/ui/Icon';
import type { MemberCard } from '../model/types';
import { LastActive } from './LastActive';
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
        {/* 사진이 보이도록 아래로 갈수록 짙어지는 배경 */}
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.nameArea}>
          <Text className="text-2xl font-bold text-white">
            {member.nickname} <Text className="text-lg font-normal">{member.age}</Text>
          </Text>
          {member.city && (
            <View className="mt-0.5 flex-row items-center gap-1">
              <Icon name="location-outline" size={14} className="text-white" />
              <Text className="text-sm text-white">{member.city}</Text>
            </View>
          )}
          <LastActive value={member.lastActive} />
        </LinearGradient>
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

// LinearGradient 는 NativeWind 의 className 을 받지 않는다
const styles = StyleSheet.create({
  nameArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 16,
  },
});
