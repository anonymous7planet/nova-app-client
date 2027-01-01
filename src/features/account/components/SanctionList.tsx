/** 내 제재 내역과 지금 위반 점수 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { InfoRow } from '@/shared/ui/InfoRow';
import type { Sanctions } from '../model/types';
import { SanctionRules } from './SanctionRules';

export function SanctionList({ currentPoints, sanctions }: Sanctions) {
  const { t } = useTranslation('member');
  const format = useFormatter();

  if (sanctions.length === 0) {
    return (
      <View className="gap-3">
        <EmptyState icon="shield-checkmark-outline" message={t('sanction.empty')} />
        <SanctionRules />
      </View>
    );
  }
  return (
    <View className="gap-3">
      <Card title={t('sanction.points')}>
        <Text className="text-3xl font-bold text-foreground">{currentPoints}</Text>
      </Card>
      {sanctions.map((sanction) => (
        <Card key={sanction.sanctionId}>
          <Badge tone={sanction.type === 'WARNING' ? 'warning' : 'danger'} className="mb-2">
            {t(`sanction.type.${sanction.type}`)}
          </Badge>
          <InfoRow
            label={t('sanction.reason')}
            value={t(`report.reason.${sanction.violationCode}`, sanction.violationCode)}
          />
          <InfoRow label={t('sanction.point')} value={String(sanction.points)} />
          <InfoRow label={t('sanction.startedAt')} value={format.dateTime(sanction.startedAt)} />
          {sanction.endsAt && (
            <InfoRow label={t('sanction.endsAt')} value={format.dateTime(sanction.endsAt)} />
          )}
        </Card>
      ))}
      <SanctionRules />
    </View>
  );
}
