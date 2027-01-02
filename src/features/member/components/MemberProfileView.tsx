/** 다른 회원의 프로필: 사진(이름·나이·지역을 얹는다), 기본 정보, 직장·학교, 결혼·가족, 관심사·특기, 자기소개 */
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { fromYesNo } from '@/shared/api/codes';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { Icon } from '@/shared/ui/Icon';
import { ImageViewer } from '@/shared/ui/ImageViewer';
import type { MemberProfile } from '../model/types';
import { LastActive } from './LastActive';
import { MatchScore } from './MatchScore';
import { ProfileFacts } from './ProfileFacts';
import { SimilarCategories } from './SimilarCategories';
import { TrustCard } from './TrustCard';

/** 화면 양쪽 여백 16씩을 뺀 폭. 넓은 화면에서는 `Screen` 의 최대 폭(512)에 맞춘다 */
const usePhotoWidth = () => Math.min(useWindowDimensions().width, 512) - 32;

export function MemberProfileView({ profile }: { profile: MemberProfile }) {
  const { t } = useTranslation('member');
  const { t: tAuth } = useTranslation('auth');
  const [openedUrl, setOpenedUrl] = useState<string | null>(null);
  const { labelOf } = useEnumCodes('hobby');
  const width = usePhotoWidth();
  const { summary, images, hobbies, introductions } = profile;
  const photoLabel = t('card.photo', { nickname: summary.nickname });
  const specialties = profile.specialties ?? [];
  // 잘 맞는 이유를 말로 풀어 준다
  const commonCount = summary.commonHobbies?.length ?? 0;
  const matched = profile.matchedConditions ?? 0;
  const reasons = [
    commonCount > 0 ? t('profile.reason.hobbies', { count: commonCount }) : null,
    matched > 0 ? t('profile.reason.conditions', { count: matched }) : null,
  ].filter(Boolean);
  // 나와 겹치는 관심사를 앞에 둔다
  const isCommon = (hobby: string) => summary.commonHobbies?.includes(hobby) ?? false;
  const sortedHobbies = [...hobbies.filter(isCommon), ...hobbies.filter((h) => !isCommon(h))];

  return (
    <>
      <View className="overflow-hidden rounded-3xl">
        {images.length === 0 ? (
          <AuthImage url={null} label={photoLabel} className="h-96 w-full" />
        ) : (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {images.map((image, index) => (
              <Pressable
                key={image.imageId}
                accessibilityRole="button"
                accessibilityLabel={t('profile.enlarge', { number: index + 1 })}
                onPress={() => setOpenedUrl(image.url)}
                style={{ width }}
              >
                <AuthImage
                  url={image.url}
                  label={`${photoLabel} ${index + 1}/${images.length}`}
                  className="h-96 w-full"
                />
                {fromYesNo(image.isIdPhoto) && (
                  <Badge className="absolute left-3 top-3">{t('card.idPhoto')}</Badge>
                )}
                <Text className="absolute right-3 top-3 overflow-hidden rounded-full bg-black/50 px-2.5 py-0.5 text-xs text-white">
                  {index + 1}/{images.length}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
        {/* 사진을 넘기고 누를 수 있게 글자 칸은 손짓을 받지 않는다 */}
        <View pointerEvents="none" style={styles.nameArea}>
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.gradient}>
            <Text accessibilityRole="header" className="text-2xl font-bold text-white">
              {summary.nickname} <Text className="text-lg font-normal">{summary.age}</Text>
            </Text>
            {summary.city && (
              <View className="mt-0.5 flex-row items-center gap-1">
                <Icon name="location-outline" size={14} className="text-white" />
                <Text className="text-sm text-white">{summary.city}</Text>
              </View>
            )}
            <LastActive value={summary.lastActive} />
          </LinearGradient>
        </View>
      </View>
      <ImageViewer url={openedUrl} label={photoLabel} onClose={() => setOpenedUrl(null)} />

      <View className="gap-3">
        <MatchScore score={summary.score} />
        {reasons.length > 0 && (
          <Text className="text-sm text-muted-foreground">{reasons.join(' · ')}</Text>
        )}
        <SimilarCategories categories={summary.similarCategories} />
      </View>

      <ProfileFacts profile={profile} />

      {hobbies.length > 0 && (
        <Card title={t('profile.hobbies')}>
          <View className="flex-row flex-wrap gap-1.5">
            {sortedHobbies.map((hobby) => (
              <Badge key={hobby} tone={isCommon(hobby) ? 'soft' : 'muted'}>
                {labelOf(hobby)}
              </Badge>
            ))}
          </View>
        </Card>
      )}

      {specialties.length > 0 && (
        <Card title={t('profile.specialties')}>
          <View className="flex-row flex-wrap gap-1.5">
            {specialties.map((value) => (
              <Badge key={value} tone="muted">
                {tAuth(`specialty.${value}`, value)}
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
      <TrustCard profile={profile} />
    </>
  );
}

// LinearGradient 는 NativeWind 의 className 을 받지 않는다
const styles = StyleSheet.create({
  nameArea: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  gradient: { paddingHorizontal: 20, paddingTop: 48, paddingBottom: 16 },
});
