import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useRelationActions } from '../hooks/useRelationActions';
import type { FriendRequest } from '../model/types';
import { MemberRow } from './MemberRow';

export interface RequestListProps {
  requests: readonly FriendRequest[];
  /** 없으면 프로필을 열 수 없다 (친구찾기) */
  onOpenMember?: (userUuid: string) => void;
}

/** 받은 친구 요청: 수락·거절 */
export function ReceivedRequests({ requests, onOpenMember }: RequestListProps) {
  const { t } = useTranslation('member');
  const format = useFormatter();
  const actions = useRelationActions();

  if (requests.length === 0) {
    return <EmptyState icon="mail-open-outline" message={t('friend.emptyReceived')} />;
  }
  return requests.map(({ requestId, mode, member, expiresAt }) => (
    <Card key={requestId} className="p-4">
      <MemberRow
        member={member}
        isAgeHidden={mode === 'FRIEND'}
        onPress={onOpenMember && (() => onOpenMember(member.userUuid))}
      />
      <Text className="mb-3 text-xs text-muted-foreground">
        {t('friend.expiresAt', { date: format.dateTime(expiresAt) })}
      </Text>
      <View className="flex-row gap-2">
        <Button
          variant="outline"
          className="flex-1"
          disabled={actions.isPending}
          onPress={() => void actions.reject(requestId, member.nickname)}
        >
          {t('friend.reject')}
        </Button>
        <Button
          className="flex-1"
          disabled={actions.isPending}
          onPress={() => actions.accept(requestId)}
        >
          {t('friend.accept')}
        </Button>
      </View>
    </Card>
  ));
}
