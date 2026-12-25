import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useUnblockMember } from '../hooks/useMembers';
import type { BlockedMember } from '../model/types';

export function BlockList({ members }: { members: readonly BlockedMember[] }) {
  const { t } = useTranslation('member');
  const format = useFormatter();
  const unblock = useUnblockMember();

  if (members.length === 0) {
    return <EmptyState icon="happy-outline" message={t('block.empty')} />;
  }
  return members.map(({ userUuid, nickname, blockedAt }) => (
    <View key={userUuid} className="min-h-16 flex-row items-center gap-3 border-b border-border">
      <View className="flex-1">
        <Text className="text-base font-semibold text-foreground">{nickname}</Text>
        <Text className="text-sm text-muted-foreground">
          {t('block.blockedAt', { date: format.date(blockedAt) })}
        </Text>
      </View>
      <Button
        variant="outline"
        size="sm"
        accessibilityLabel={t('block.unblockLabel', { nickname })}
        disabled={unblock.isPending}
        onPress={() => unblock.mutate(userUuid)}
      >
        {t('block.unblock')}
      </Button>
    </View>
  ));
}
