/** 하단 탭 4개: 소개, 친구, 채팅, 내 정보. 탭 숫자는 받은 친구 요청 수와 안 읽은 대화 수 */
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsApproved } from '@/features/account';
import { useChatRooms } from '@/features/chat';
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

export default function TabLayout() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  // 승인 전에는 친구·채팅 API 가 거절되므로 부르지 않는다
  const isApproved = useIsApproved();
  const requests = useFriendRequests('RECEIVED', isApproved);
  const rooms = useChatRooms({ enabled: isApproved });
  const unreadCount = rooms.data?.reduce((sum, room) => sum + room.unreadCount, 0) ?? 0;
  useOnReturn(() => {
    if (!isApproved) return;
    void requests.refetch();
    void rooms.refetch();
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
        tabBarBadgeStyle: { backgroundColor: colors.danger },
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
          tabBarBadge: toBadge(requests.data?.length ?? 0),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: t('nav.chats'),
          tabBarIcon: ICONS.chats,
          tabBarBadge: toBadge(unreadCount),
        }}
      />
      <Tabs.Screen name="me" options={{ title: t('nav.me'), tabBarIcon: ICONS.me }} />
    </Tabs>
  );
}
