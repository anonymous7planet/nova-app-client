/** 내 정보 화면 (`/me`): 내 사진·이름과 계정 메뉴 */
import { useRouter, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useApproval, useModes } from '@/features/account';
import { useAuthStore, useLogout } from '@/features/auth';
import { PhotoStrip } from '@/features/photo';
import { useMyInfo } from '@/features/profile';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import type { IconProps } from '@/shared/ui/Icon';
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
  const { t: tSupport } = useTranslation('support');
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: info } = useMyInfo();
  const { data: modes } = useModes();
  const { data: approval } = useApproval();
  const logout = useLogout();

  const profileMenu: MenuItem[] = [
    { icon: 'create-outline', label: t('profile.title'), href: '/profile-edit' },
    { icon: 'images-outline', label: t('me.managePhotos'), href: '/photos' },
    { icon: 'heart-outline', label: tMember('preference.title'), href: '/preference' },
  ];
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
      <View>
        <Text accessibilityRole="header" className="text-2xl font-bold text-foreground">
          {info?.nickname ?? user?.name}
        </Text>
        <Text className="text-sm text-muted-foreground">{user?.email}</Text>
      </View>
      <PhotoStrip />
      {[profileMenu, supportMenu].map((menu, index) => (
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
