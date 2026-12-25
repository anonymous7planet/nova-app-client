/** 친구 화면 (`/friends?tab=received`): 친구, 받은 요청, 보낸 요청 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ApprovalGate } from '@/features/account';
import {
  FriendList,
  ReceivedRequests,
  SentRequests,
  useFriendRequests,
  useFriends,
} from '@/features/member';
import { useOnReturn } from '@/shared/hooks/useScreenActive';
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
  const { t } = useTranslation('member');
  const router = useRouter();
  // 고른 탭을 주소에 두어 알림에서 "받은 요청" 을 바로 열 수 있게 한다
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const tab: FriendTab = TABS.find((value) => value === tabParam) ?? 'friends';
  const friends = useFriends();
  const received = useFriendRequests('RECEIVED');
  const sent = useFriendRequests('SENT');

  const refresh = () => Promise.all([friends.refetch(), received.refetch(), sent.refetch()]);
  useOnReturn(() => void refresh());
  const openMember = (userUuid: string) => router.push(`/members/${userUuid}`);

  return (
    <Screen hasTabBar onRefresh={refresh}>
      <SegmentedTabs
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
          {(list) => <FriendList friends={list} onOpenMember={openMember} />}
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
