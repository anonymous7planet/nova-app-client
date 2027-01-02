/** 다른 회원 프로필 화면 (`/members/{userUuid}`): 친구 요청, 신고, 차단 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useChatRooms } from '@/features/chat';
import {
  MemberProfileView,
  RelationButtons,
  useMemberProfile,
  useRelationActions,
} from '@/features/member';
import { Button } from '@/shared/ui/Button';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function MemberPage() {
  const { t } = useTranslation('member');
  const router = useRouter();
  const { userUuid } = useLocalSearchParams<{ userUuid: string }>();
  const profile = useMemberProfile(userUuid);
  const actions = useRelationActions();
  const { data: rooms } = useChatRooms('DATING');
  const nickname = profile.data?.summary.nickname ?? '';

  const room = rooms?.find(({ member }) => member.userUuid === userUuid);
  const openChat = () => router.push(room ? `/chats/${room.roomId}` : '/chats');

  return (
    <Screen
      footer={
        profile.data && (
          <RelationButtons
            userUuid={userUuid}
            nickname={nickname}
            mode="DATING"
            // 친구가 되면 방이 생기고, 삭제해도 방은 남는다
            wasFriend={room?.sendable === false}
            canRequest={profile.data.canRequest}
            onChat={openChat}
          />
        )
      }
    >
      <QueryView query={profile}>
        {(data) => (
          <>
            <MemberProfileView profile={data} />
            <View className="flex-row justify-center gap-2">
              <Button variant="ghost" size="sm" onPress={() => router.push(`/report/${userUuid}`)}>
                {t('report.title')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={actions.isPending}
                onPress={() => void actions.block(userUuid, nickname, () => router.dismissTo('/'))}
              >
                {t('block.action')}
              </Button>
            </View>
          </>
        )}
      </QueryView>
    </Screen>
  );
}
