/** 홈 화면 (`/`, 로그인 필요): 배너·팝업과 오늘 소개된 회원 */
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { ApprovalGate, isDatingPaused, useModes, useSanctionAlert } from '@/features/account';
import { useAuthStore } from '@/features/auth';
import { DisplayBanners, DisplayPopups } from '@/features/display';
import { RecommendationCard, useRecommendations } from '@/features/member';
import { SurveyInvite, useTodaySurvey } from '@/features/survey';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function HomePage() {
  const router = useRouter();
  const isNewMember = useAuthStore((s) => s.isNewMember);
  useSanctionAlert(() => router.push('/sanctions'));

  // 가입하면 로그인 상태가 되면서 홈이 열린다. 이어서 사진 등록 화면으로 보낸다
  useEffect(() => {
    if (!isNewMember) return;
    useAuthStore.setState({ isNewMember: false });
    router.push('/photos');
  }, [isNewMember, router]);

  return (
    <>
      <ApprovalGate>
        <TodayMembers />
      </ApprovalGate>
      <DisplayPopups />
    </>
  );
}

function TodayMembers() {
  const { t } = useTranslation('member');
  const router = useRouter();
  const recommendations = useRecommendations();
  const survey = useTodaySurvey();
  const modes = useModes();

  // 하루 중간에도 소개가 늘고 설문이 새로 열린다. 맞선을 켜 둔 회원이 아니면 설문은 부르지 않는다
  const refresh = () =>
    Promise.all([modes.refetch(), recommendations.refetch(), survey.isEnabled && survey.refetch()]);
  useOnReturn(() => void refresh());

  return (
    <Screen hasTabBar onRefresh={refresh}>
      <DisplayBanners />
      <SurveyInvite onOpen={() => router.push('/survey')} />
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-2xl font-bold text-foreground">
          {t('home.title')}
        </Text>
        <Text className="text-sm text-muted-foreground">{t('home.subtitle')}</Text>
      </View>
      {/* 모드를 알기 전에 빈 목록 안내가 잠깐 보이지 않게 기다린다. 확인에 실패하면 소개를 그대로 보여 준다 */}
      <QueryView
        query={modes.isPending ? { ...recommendations, data: undefined } : recommendations}
      >
        {(members) =>
          modes.data?.datingEnabled === false ? (
            <EmptyState
              icon="heart-circle-outline"
              message={t(modes.data.datingAvailable ? 'home.datingOff' : 'mode.DATING.unavailable')}
              action={
                <Button
                  disabled={!modes.data.datingAvailable}
                  onPress={() => router.push('/modes')}
                >
                  {t('home.turnOnDating')}
                </Button>
              }
            />
          ) : members.length === 0 && modes.data && isDatingPaused(modes.data) ? (
            <EmptyState
              icon="alert-circle-outline"
              message={t('mode.required.paused')}
              action={
                <Button onPress={() => router.push('/modes')}>{t('home.fillRequired')}</Button>
              }
            />
          ) : members.length === 0 ? (
            <EmptyState
              icon="planet-outline"
              message={t('home.empty')}
              action={
                <Button variant="outline" onPress={() => router.push('/preference')}>
                  {t('home.openPreference')}
                </Button>
              }
            />
          ) : (
            members.map((member) => (
              <RecommendationCard
                key={member.userUuid}
                member={member}
                onPress={() => router.push(`/members/${member.userUuid}`)}
              />
            ))
          )
        }
      </QueryView>
    </Screen>
  );
}
