/** 이 모드에서 나와의 관계에 따라 요청·취소·수락·대화로 바뀌는 버튼. 프로필과 친구가 아닌 채팅방 아래에 둔다 */
import { useTranslation } from 'react-i18next';
import type { MemberMode } from '@/shared/api/codes';
import { Button } from '@/shared/ui/Button';
import { Spinner } from '@/shared/ui/Spinner';
import { useFriendRequests, useFriends } from '../hooks/useMembers';
import { useRelationActions } from '../hooks/useRelationActions';
import { findRelation } from '../model/relation';

export interface RelationButtonsProps {
  userUuid: string;
  nickname: string;
  mode: MemberMode;
  /** 친구였다가 삭제한 사이인지 */
  wasFriend: boolean;
  /** 서버가 지금은 요청할 수 없다고 하면 false. 이유는 알려 주지 않는다 */
  canRequest?: boolean;
  /** 없으면 친구일 때 버튼을 보여 주지 않는다 (이미 채팅방 안) */
  onChat?: () => void;
}

export function RelationButtons({
  userUuid,
  nickname,
  mode,
  wasFriend,
  canRequest = true,
  onChat,
}: RelationButtonsProps) {
  const { t } = useTranslation('member');
  const actions = useRelationActions();
  const friends = useFriends(mode);
  const received = useFriendRequests(mode, 'RECEIVED');
  const sent = useFriendRequests(mode, 'SENT');

  // 관계를 모르는 동안 "친구 요청" 을 보여 주면 이미 보낸 사람이 또 누를 수 있다
  if ([friends, received, sent].some((query) => query.isPending)) return <Spinner />;
  const relation = findRelation(
    userUuid,
    friends.data ?? [],
    received.data ?? [],
    sent.data ?? [],
    wasFriend && !actions.isRequestRefused,
  );

  switch (relation.type) {
    case 'friend':
      return onChat ? (
        <Button className="flex-1" onPress={onChat}>
          {t('friend.chat')}
        </Button>
      ) : null;
    case 'received':
      return (
        <>
          <Button
            variant="outline"
            className="flex-1"
            disabled={actions.isPending}
            onPress={() => void actions.reject(relation.requestId, nickname)}
          >
            {t('friend.reject')}
          </Button>
          <Button
            className="flex-1"
            disabled={actions.isPending}
            onPress={() => actions.accept(relation.requestId)}
          >
            {t('friend.accept')}
          </Button>
        </>
      );
    case 'sent':
      return (
        <Button
          variant="outline"
          className="flex-1"
          disabled={actions.isPending}
          onPress={() => void actions.cancel(relation.requestId, nickname)}
        >
          {t('friend.cancelWaiting')}
        </Button>
      );
    case 'ended':
      return (
        <Button className="flex-1" disabled>
          {t('friend.alreadyRequested')}
        </Button>
      );
    default:
      return (
        <Button
          className="flex-1"
          loading={actions.isPending}
          disabled={!canRequest}
          onPress={() => actions.request(userUuid, mode)}
        >
          {t('friend.request')}
        </Button>
      );
  }
}
