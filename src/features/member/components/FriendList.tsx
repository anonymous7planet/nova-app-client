import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useRelationActions } from '../hooks/useRelationActions';
import type { Friend } from '../model/types';
import { MemberRow } from './MemberRow';

export interface FriendListProps {
  friends: readonly Friend[];
  onOpenMember: (userUuid: string) => void;
}

export function FriendList({ friends, onOpenMember }: FriendListProps) {
  const { t } = useTranslation('member');
  const format = useFormatter();
  const actions = useRelationActions();

  if (friends.length === 0) {
    return <EmptyState icon="people-outline" message={t('friend.empty')} />;
  }
  return friends.map(({ member, friendsSince }) => (
    <MemberRow
      key={member.userUuid}
      member={member}
      description={t('friend.since', { date: format.date(friendsSince) })}
      onPress={() => onOpenMember(member.userUuid)}
      right={
        <Button
          variant="ghost"
          size="sm"
          disabled={actions.isPending}
          onPress={() => void actions.remove(member.userUuid, member.nickname)}
        >
          {t('friend.remove')}
        </Button>
      }
    />
  ));
}
