/** 오늘 소개된 회원 카드를 옆으로 넘겨 본다. 다음 카드가 살짝 보여 더 있다는 것을 알린다 */
import { ScrollView, useWindowDimensions, View } from 'react-native';
import type { MemberCard } from '../model/types';
import { RecommendationCard } from './RecommendationCard';

export interface RecommendationPagerProps {
  members: readonly MemberCard[];
  onOpenMember: (userUuid: string) => void;
}

const GAP = 12;
/** 다음 카드가 보이는 너비 */
const PEEK = 24;

export function RecommendationPager({ members, onOpenMember }: RecommendationPagerProps) {
  const { width } = useWindowDimensions();
  // 화면 좌우 여백(16씩)을 뺀 너비. 큰 화면은 Screen 의 최대 너비(max-w-lg)를 따른다
  const content = Math.min(width, 512) - 32;
  const cardWidth = members.length > 1 ? content - PEEK : content;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardWidth + GAP}
      decelerationRate="fast"
      // 카드 높이가 달라도 위쪽을 맞춘다
      contentContainerStyle={{ gap: GAP, alignItems: 'flex-start' }}
    >
      {members.map((member) => (
        <View key={member.userUuid} style={{ width: cardWidth }}>
          <RecommendationCard member={member} onPress={() => onOpenMember(member.userUuid)} />
        </View>
      ))}
    </ScrollView>
  );
}
