import { useTranslation } from 'react-i18next';
import type { MemberMode } from '@/shared/api/codes';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useRelationActions } from '../hooks/useRelationActions';
import type { Friend } from '../model/types';
import { MemberRow } from './MemberRow';

export interface FriendListProps {
  mode: MemberMode;
  friends: readonly Friend[];
  /** 없으면 프로필을 열 수 없다 (친구찾기) */
  onOpenMember?: (userUuid: string) => void;
}

export function FriendList({ mode, friends, onOpenMember }: FriendListProps) {
  const { t } = useTranslation('member');
  const format = useFormatter();
  const actions = useRelationActions();

  if (friends.length === 0) {
    return (
      <EmptyState
        icon="people-outline"
        message={t(mode === 'FRIEND' ? 'friend.emptyFriend' : 'friend.empty')}
      />
    );
  }
  return friends.map(({ member, friendsSince }) => (
    <MemberRow
      key={member.userUuid}
      member={member}
      description={t('friend.since', { date: format.date(friendsSince) })}
      isAgeHidden={mode === 'FRIEND'}
      onPress={onOpenMember && (() => onOpenMember(member.userUuid))}
      right={
        <Button
          variant="ghost"
          size="sm"
          disabled={actions.isPending}
          onPress={() => void actions.remove(member.userUuid, member.nickname, mode)}
        >
          {t('friend.remove')}
        </Button>
      }
    />
  ));
}
