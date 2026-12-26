/** 소개받은 회원의 프로필 화면 아래 버튼. 소개팅/맞선에서 나와의 관계에 따라 요청·취소·수락·대화로 바뀐다 */
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Spinner } from '@/shared/ui/Spinner';
import { useFriendRequests, useFriends } from '../hooks/useMembers';
import { useRelationActions } from '../hooks/useRelationActions';
import { findRelation } from '../model/relation';

export interface RelationButtonsProps {
  userUuid: string;
  nickname: string;
  onChat: () => void;
}

export function RelationButtons({ userUuid, nickname, onChat }: RelationButtonsProps) {
  const { t } = useTranslation('member');
  const actions = useRelationActions();
  const friends = useFriends('DATING');
  const received = useFriendRequests('DATING', 'RECEIVED');
  const sent = useFriendRequests('DATING', 'SENT');

  // 관계를 모르는 동안 "친구 요청" 을 보여 주면 이미 보낸 사람이 또 누를 수 있다
  if ([friends, received, sent].some((query) => query.isPending)) return <Spinner />;
  const relation = findRelation(userUuid, friends.data ?? [], received.data ?? [], sent.data ?? []);

  switch (relation.type) {
    case 'friend':
      return (
        <Button className="flex-1" onPress={onChat}>
          {t('friend.chat')}
        </Button>
      );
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
          onPress={() => actions.request(userUuid)}
        >
          {t('friend.request')}
        </Button>
      );
  }
}
