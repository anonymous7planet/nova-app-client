/** 하단 탭 4개: 소개, 친구, 채팅, 내 정보. 탭 숫자는 켜 둔 모드의 받은 친구 요청 수와 안 읽은 대화 수 */
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEnabledModes, useIsApproved } from '@/features/account';
import { countUnread, useChatRooms } from '@/features/chat';
import { useFriendRequests } from '@/features/member';
import { NotificationBell } from '@/features/notification';
import { env } from '@/shared/config/env';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { useThemeColors } from '@/shared/theme';
import { Icon, type IconProps } from '@/shared/ui/Icon';

// 화면을 다시 그릴 때마다 새 함수가 만들어지지 않게 밖에 둔다
const renderBell = () => <NotificationBell />;
const tabIcon = (name: IconProps['name'], activeName: IconProps['name']) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <Icon
        name={focused ? activeName : name}
        className={focused ? 'text-primary' : 'text-muted-foreground'}
      />
    );
  };
const ICONS = {
  home: tabIcon('planet-outline', 'planet'),
  friends: tabIcon('people-outline', 'people'),
  chats: tabIcon('chatbubbles-outline', 'chatbubbles'),
  me: tabIcon('person-outline', 'person'),
};

/** 기본 높이(49)에서는 한글 이름의 아래쪽이 잘린다 */
const TAB_BAR_HEIGHT = 62;

/** 0 이면 숫자를 붙이지 않는다 */
const toBadge = (count: number) => (count > 99 ? '99+' : count || undefined);
/** 배지는 아이콘 너비 안에 놓여, 너비를 정해 주지 않으면 "99+" 가 잘린다 */
const WIDE_BADGE_WIDTH = 32;

export default function TabLayout() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  // 승인 전에는 친구·채팅 API 가 거절되므로 부르지 않는다
  const isApproved = useIsApproved();
  const enabledModes = useEnabledModes();
  const hasFriend = isApproved && !!enabledModes?.includes('FRIEND');
  const hasDating = isApproved && !!enabledModes?.includes('DATING');
  const friendRequests = useFriendRequests('FRIEND', 'RECEIVED', hasFriend);
  const datingRequests = useFriendRequests('DATING', 'RECEIVED', hasDating);
  const friendRooms = useChatRooms('FRIEND', { enabled: hasFriend });
  const datingRooms = useChatRooms('DATING', { enabled: hasDating });
  const requestCount = (friendRequests.data?.length ?? 0) + (datingRequests.data?.length ?? 0);
  const unreadCount = countUnread(friendRooms.data) + countUnread(datingRooms.data);
  useOnReturn(() => {
    // 꺼진 조회에 refetch 를 부르면 그대로 요청이 나가므로 켜 둔 모드만 부른다
    const active = [
      ...(hasFriend ? [friendRequests, friendRooms] : []),
      ...(hasDating ? [datingRequests, datingRooms] : []),
    ];
    active.forEach((query) => void query.refetch());
  });

  const badgeStyle = (count: number) => ({
    backgroundColor: colors.danger,
    ...(count > 99 && { minWidth: WIDE_BADGE_WIDTH, fontSize: 11 }),
  });

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.foreground,
        headerShadowVisible: false,
        headerRight: renderBell,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: 6,
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 12, lineHeight: 18 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors['muted-foreground'],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: env.appName, tabBarLabel: t('nav.home'), tabBarIcon: ICONS.home }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: t('nav.friends'),
          tabBarIcon: ICONS.friends,
          tabBarBadge: toBadge(requestCount),
          tabBarBadgeStyle: badgeStyle(requestCount),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: t('nav.chats'),
          tabBarIcon: ICONS.chats,
          tabBarBadge: toBadge(unreadCount),
          tabBarBadgeStyle: badgeStyle(unreadCount),
        }}
      />
      <Tabs.Screen name="me" options={{ title: t('nav.me'), tabBarIcon: ICONS.me }} />
    </Tabs>
  );
}
