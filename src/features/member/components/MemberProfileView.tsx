/** 다른 회원의 프로필: 사진, 기본 정보, 결혼·가족, 관심사, 자기소개 */
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { fromYesNo } from '@/shared/api/codes';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import type { MemberProfile } from '../model/types';
import { MatchScore } from './MatchScore';
import { ProfileFacts } from './ProfileFacts';
import { SimilarCategories } from './SimilarCategories';

/** 화면 양쪽 여백 16씩을 뺀 폭. 넓은 화면에서는 `Screen` 의 최대 폭(512)에 맞춘다 */
const usePhotoWidth = () => Math.min(useWindowDimensions().width, 512) - 32;

export function MemberProfileView({ profile }: { profile: MemberProfile }) {
  const { t } = useTranslation('member');
  const { labelOf } = useEnumCodes('hobby');
  const width = usePhotoWidth();
  const { summary, images, hobbies, introductions } = profile;
  const photoLabel = t('card.photo', { nickname: summary.nickname });

  return (
    <>
      <View className="overflow-hidden rounded-3xl">
        {images.length === 0 ? (
          <AuthImage url={null} label={photoLabel} className="h-96 w-full" />
        ) : (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {images.map((image, index) => (
              <View key={image.imageId} style={{ width }}>
                <AuthImage
                  url={image.url}
                  label={`${photoLabel} ${index + 1}/${images.length}`}
                  className="h-96 w-full"
                />
                {fromYesNo(image.isIdPhoto) && (
                  <Badge className="absolute bottom-3 left-3">{t('card.idPhoto')}</Badge>
                )}
                <Text className="absolute bottom-3 right-3 overflow-hidden rounded-full bg-black/50 px-2.5 py-0.5 text-xs text-white">
                  {index + 1}/{images.length}
                </Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View className="gap-3">
        <Text accessibilityRole="header" className="text-2xl font-bold text-foreground">
          {summary.nickname} <Text className="text-lg font-normal">{summary.age}</Text>
        </Text>
        {summary.city && <Text className="text-base text-muted-foreground">{summary.city}</Text>}
        <MatchScore score={summary.score} />
        <SimilarCategories categories={summary.similarCategories} />
      </View>

      <ProfileFacts profile={profile} />

      {hobbies.length > 0 && (
        <Card title={t('profile.hobbies')}>
          <View className="flex-row flex-wrap gap-1.5">
            {hobbies.map((hobby) => (
              <Badge key={hobby} tone={summary.commonHobbies?.includes(hobby) ? 'soft' : 'muted'}>
                {labelOf(hobby)}
              </Badge>
            ))}
          </View>
        </Card>
      )}

      {introductions.map(({ title, content }, index) => (
        <Card key={`${index}-${title}`}>
          <Text className="mb-2 text-base font-semibold text-foreground">{title}</Text>
          <Text className="text-base leading-6 text-foreground">{content}</Text>
        </Card>
      ))}
    </>
  );
}
