/** 친구 화면 (`/friends?tab=received`): 고른 모드의 친구, 받은 요청, 보낸 요청 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ApprovalGate } from '@/features/account';
import { useChatRooms } from '@/features/chat';
import {
  FriendList,
  ReceivedRequests,
  SentRequests,
  useFriendRequests,
  useFriends,
} from '@/features/member';
import { ModeSwitch, useModeView, type ModeView } from '@/features/mode';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
import { PageLoading } from '@/shared/ui/PageLoading';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';
import { SegmentedTabs } from '@/shared/ui/SegmentedTabs';

const TABS = ['friends', 'received', 'sent'] as const;
type FriendTab = (typeof TABS)[number];

export default function FriendsPage() {
  return (
    <ApprovalGate>
      <Friends />
    </ApprovalGate>
  );
}

function Friends() {
  const view = useModeView();
  return view ? <ModeFriends {...view} /> : <PageLoading />;
}

function ModeFriends({ mode, otherMode, isSwitchable }: ModeView) {
  const { t } = useTranslation('member');
  const router = useRouter();
  // 고른 탭을 주소에 두어 알림에서 "받은 요청" 을 바로 열 수 있게 한다
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const tab: FriendTab = TABS.find((value) => value === tabParam) ?? 'friends';
  const friends = useFriends(mode);
  const { data: rooms } = useChatRooms(mode);
  const received = useFriendRequests(mode, 'RECEIVED');
  const sent = useFriendRequests(mode, 'SENT');
  const otherReceived = useFriendRequests(otherMode, 'RECEIVED', isSwitchable);

  const refresh = () =>
    Promise.all([
      friends.refetch(),
      received.refetch(),
      sent.refetch(),
      isSwitchable && otherReceived.refetch(),
    ]);
  useOnReturn(() => void refresh());
  // 친구찾기 친구의 프로필은 아직 서버가 보여 주지 않는다
  const openMember =
    mode === 'DATING' ? (userUuid: string) => router.push(`/members/${userUuid}`) : undefined;

  const openChat = (userUuid: string) => {
    const room = rooms?.find(({ member }) => member.userUuid === userUuid);
    router.push(room ? `/chats/${room.roomId}` : '/chats');
  };

  return (
    <Screen hasTabBar onRefresh={refresh}>
      {isSwitchable && <ModeSwitch mode={mode} hasNewInOther={!!otherReceived.data?.length} />}
      <SegmentedTabs
        variant="pill"
        value={tab}
        onValueChange={(value) => router.setParams({ tab: value })}
        tabs={[
          { value: 'friends', label: t('friend.tab.friends') },
          { value: 'received', label: t('friend.tab.received'), count: received.data?.length },
          { value: 'sent', label: t('friend.tab.sent') },
        ]}
      />
      {tab === 'friends' && (
        <QueryView query={friends}>
          {(list) => (
            <FriendList mode={mode} friends={list} onOpenMember={openMember} onChat={openChat} />
          )}
        </QueryView>
      )}
      {tab === 'received' && (
        <QueryView query={received}>
          {(list) => <ReceivedRequests requests={list} onOpenMember={openMember} />}
        </QueryView>
      )}
      {tab === 'sent' && (
        <QueryView query={sent}>
          {(list) => <SentRequests requests={list} onOpenMember={openMember} />}
        </QueryView>
      )}
    </Screen>
  );
}
