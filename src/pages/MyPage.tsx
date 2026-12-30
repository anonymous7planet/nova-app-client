/** 내 정보 화면 (`/me`): 내 사진·이름, 내 프로필·이상형, 계정 메뉴 */
import { useRouter, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import {
  missingItemsOf,
  useApproval,
  useModes,
  usePreferenceCount,
  type ServiceMode,
} from '@/features/account';
import { useAuthStore, useLogout } from '@/features/auth';
import { useMyProfileImages } from '@/features/photo';
import { countMissing, useMyInfo } from '@/features/profile';
import { fromYesNo } from '@/shared/api/codes';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Icon, type IconProps } from '@/shared/ui/Icon';
import { ListItem } from '@/shared/ui/ListItem';
import { Screen } from '@/shared/ui/Screen';

interface MenuItem {
  icon: IconProps['name'];
  label: string;
  href: Href;
  value?: string;
}

export default function MyPage() {
  const { t } = useTranslation();
  const { t: tMember } = useTranslation('member');
  const { t: tAuth } = useTranslation('auth');
  const { t: tSupport } = useTranslation('support');
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: info } = useMyInfo();
  const { data: modes, isError: isModesFailed, refetch: refetchModes } = useModes();
  // 프로필을 채우고 돌아오면 남은 항목 수가 줄어야 한다
  useOnReturn(() => void refetchModes());
  const missingCount = modes?.datingEnabled
    ? countMissing(missingItemsOf(modes, modes.serviceMode))
    : 0;
  // 이상형은 소개팅/맞선에서만 쓴다. 모드를 확인하지 못했으면 감추지 않는다
  const isDatingOn = modes ? modes.datingEnabled : isModesFailed;
  const { data: photos } = useMyProfileImages();
  const mainPhoto = photos?.find(({ isMain }) => fromYesNo(isMain)) ?? photos?.[0];
  const { data: approval } = useApproval();
  const logout = useLogout();

  const profileMenu: MenuItem[] = [];
  if (modes) {
    const enabled = [
      modes.friendEnabled && tMember('mode.FRIEND.name'),
      modes.datingEnabled && tMember(`serviceMode.${modes.serviceMode}.name`),
    ];
    profileMenu.push({
      icon: 'swap-horizontal-outline',
      label: tMember('mode.title'),
      href: '/modes',
      value: enabled.filter(Boolean).join(' · '),
    });
  }
  // 맞선에서 소개팅으로 바꾼 회원도 지난 답변을 볼 수 있다
  if (modes?.selectable.includes('MATCH')) {
    profileMenu.push({
      icon: 'chatbubbles-outline',
      label: tMember('survey.myAnswers'),
      href: '/survey-answers',
    });
  }
  if (approval && approval.approval !== 'APPROVED') {
    profileMenu.push({
      icon: 'hourglass-outline',
      label: tMember('approval.title'),
      href: '/approval',
      value: tMember(`approval.${approval.approval}.short`),
    });
  }
  const supportMenu: MenuItem[] = [
    { icon: 'megaphone-outline', label: tSupport('notice.title'), href: '/notices' },
    { icon: 'chatbox-ellipses-outline', label: tSupport('inquiry.title'), href: '/inquiries' },
    { icon: 'ban-outline', label: tMember('block.title'), href: '/blocks' },
    { icon: 'shield-outline', label: tMember('sanction.title'), href: '/sanctions' },
    { icon: 'settings-outline', label: t('settings.title'), href: '/settings' },
  ];

  return (
    <Screen hasTabBar>
      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('me.managePhotos')}
          onPress={() => router.push('/photos')}
          className="active:opacity-60"
        >
          <AuthImage
            url={mainPhoto?.url}
            label={tAuth('photo.main')}
            className="h-16 w-16 rounded-full"
          />
          <View className="absolute -bottom-1 -right-1 h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-primary">
            <Icon name="camera" size={14} className="text-primary-foreground" />
          </View>
        </Pressable>
        <View className="flex-1">
          <Text accessibilityRole="header" className="text-2xl font-bold text-foreground">
            {info?.nickname ?? user?.name}
          </Text>
          <Text className="text-sm text-muted-foreground">{user?.email}</Text>
        </View>
      </View>
      <View className="flex-row gap-3">
        <ProfileCard
          icon="person-circle-outline"
          title={t('me.profile')}
          description={t('me.profileDesc')}
          status={missingCount > 0 ? t('profile.missing', { count: missingCount }) : undefined}
          onPress={() => router.push('/profile-edit')}
        />
        {isDatingOn && (
          <PreferenceCard
            service={modes?.serviceMode ?? null}
            onPress={() => router.push('/preference')}
          />
        )}
      </View>
      {[profileMenu, supportMenu]
        .filter((menu) => menu.length > 0)
        .map((menu, index) => (
          <Card key={index} className="px-5 py-2">
            {menu.map(({ href, ...item }) => (
              <ListItem key={item.label} {...item} onPress={() => router.push(href)} />
            ))}
          </Card>
        ))}
      <Button variant="outline" loading={logout.isPending} onPress={() => logout.mutate()}>
        {t('nav.logout')}
      </Button>
    </Screen>
  );
}

interface PreferenceCardProps {
  service: ServiceMode | null;
  onPress: () => void;
}

function PreferenceCard({ service, onPress }: PreferenceCardProps) {
  const { t } = useTranslation('member');
  const { data: count } = usePreferenceCount(service);
  const status = count === 0 ? t('preference.notSet') : t('preference.count', { count });
  return (
    <ProfileCard
      icon="heart-circle-outline"
      title={t('preference.mine')}
      description={t('preference.mineDesc')}
      status={count === undefined ? undefined : status}
      onPress={onPress}
    />
  );
}

interface ProfileCardProps {
  icon: IconProps['name'];
  title: string;
  description: string;
  status?: string;
  onPress: () => void;
}

function ProfileCard({ icon, title, description, status, onPress }: ProfileCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={status ? `${title}, ${status}` : title}
      onPress={onPress}
      className="flex-1 gap-1 rounded-xl border border-border bg-card p-4 active:opacity-60"
    >
      <Icon name={icon} size={28} className="text-primary" />
      <Text className="text-base font-semibold text-foreground">{title}</Text>
      <Text className="text-sm text-muted-foreground">{description}</Text>
      {status && <Text className="text-sm font-semibold text-primary">{status}</Text>}
    </Pressable>
  );
}
