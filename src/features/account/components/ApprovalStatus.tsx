/** 가입 승인 상태 안내. 승인 전에도 프로필·사진은 고칠 수 있다 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Icon, type IconProps } from '@/shared/ui/Icon';
import { toast } from '@/shared/ui/toast/toastStore';
import { formatDate } from '@/shared/utils/date';
import { useAppealApproval, useRequestApproval } from '../hooks/useAccount';
import type { Approval } from '../model/types';
import { AppealForm } from './AppealForm';

const ICONS: Record<Approval['approval'], IconProps['name']> = {
  WAITING: 'hourglass-outline',
  REJECTED: 'alert-circle-outline',
  APPROVED: 'checkmark-circle-outline',
};

export function ApprovalStatus({ approval }: { approval: Approval }) {
  const { t } = useTranslation('member');
  const router = useRouter();
  const format = useFormatter();
  const request = useRequestApproval();
  const appeal = useAppealApproval();
  const { approval: status, rejectedReason, rejectedAt, appealStatus } = approval;
  const { rejectType, reapplyAvailableOn } = approval;
  const [today] = useState(() => formatDate(new Date()));
  const isPermanent = rejectType === 'PERMANENT';
  // 30일 반려는 날짜가 되어야 다시 신청할 수 있다 (`YYYY-MM-DD` 라 글자 비교로 충분하다)
  const isTooEarly = !!reapplyAvailableOn && today < reapplyAvailableOn;
  const messageKey =
    status === 'REJECTED' && rejectType && rejectType !== 'RETRY'
      ? (`approval.${rejectType}` as const)
      : (`approval.${status}.message` as const);

  return (
    <View className="gap-4">
      <View className="items-center gap-3 rounded-3xl bg-primary/10 px-6 py-10">
        <Icon name={ICONS[status]} size={56} className="text-primary" />
        <Text accessibilityRole="header" className="text-center text-xl font-bold text-foreground">
          {t(`approval.${status}.title`)}
        </Text>
        <Text className="text-center text-base leading-6 text-muted-foreground">
          {t(messageKey, { date: reapplyAvailableOn })}
        </Text>
      </View>
      {status === 'REJECTED' && (
        <Card title={t('approval.reason')}>
          <Text className="text-base leading-6 text-foreground">{rejectedReason ?? '-'}</Text>
          {rejectedAt && (
            <Text className="mt-2 text-sm text-muted-foreground">
              {format.dateTime(rejectedAt)}
            </Text>
          )}
        </Card>
      )}
      {status !== 'APPROVED' && !isPermanent && (
        <>
          <Button variant="outline" onPress={() => router.push('/profile-edit')}>
            {t('approval.editProfile')}
          </Button>
          <Button variant="outline" onPress={() => router.push('/photos')}>
            {t('approval.editPhotos')}
          </Button>
        </>
      )}
      {status === 'REJECTED' && !isPermanent && (
        <Button
          disabled={isTooEarly}
          loading={request.isPending}
          onPress={() =>
            request.mutate(undefined, { onSuccess: () => toast.success(t('approval.requested')) })
          }
        >
          {t('approval.request')}
        </Button>
      )}
      {isPermanent &&
        (appealStatus ? (
          <Card title={t('approval.appeal.title')}>
            <Text className="text-base leading-6 text-foreground">
              {t(`approval.appeal.${appealStatus}`)}
            </Text>
          </Card>
        ) : (
          <AppealForm send={appeal.mutateAsync} isSending={appeal.isPending} />
        ))}
      {status !== 'APPROVED' && (
        <Button variant="ghost" onPress={() => router.push('/inquiries')}>
          {t('approval.inquiry')}
        </Button>
      )}
    </View>
  );
}
