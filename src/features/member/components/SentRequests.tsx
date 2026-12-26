import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useRelationActions } from '../hooks/useRelationActions';
import type { FriendRequestStatus } from '../model/types';
import { MemberRow } from './MemberRow';
import type { RequestListProps } from './ReceivedRequests';

const TONES: Record<FriendRequestStatus, 'warning' | 'success' | 'muted'> = {
  PENDING: 'warning',
  ACCEPTED: 'success',
  ENDED: 'muted',
};

/** 보낸 친구 요청. 거절당했는지는 알 수 없고, 서버가 준 상태만 보여 준다 */
export function SentRequests({ requests, onOpenMember }: RequestListProps) {
  const { t } = useTranslation('member');
  const actions = useRelationActions();

  if (requests.length === 0) {
    return <EmptyState icon="paper-plane-outline" message={t('friend.emptySent')} />;
  }
  return requests.map(({ requestId, mode, member, status }) => (
    <MemberRow
      key={requestId}
      member={member}
      isAgeHidden={mode === 'FRIEND'}
      onPress={onOpenMember && (() => onOpenMember(member.userUuid))}
      right={
        <View className="flex-row items-center gap-2">
          <Badge tone={TONES[status]} className="self-center">
            {t(`friend.status.${status}`)}
          </Badge>
          {status === 'PENDING' && (
            <Button
              variant="outline"
              size="sm"
              disabled={actions.isPending}
              onPress={() => void actions.cancel(requestId, member.nickname)}
            >
              {t('friend.cancel')}
            </Button>
          )}
        </View>
      }
    />
  ));
}
