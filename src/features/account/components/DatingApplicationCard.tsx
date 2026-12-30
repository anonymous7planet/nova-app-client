/** 소개팅 신청 상태와 신청·취소·이의. 내 모드의 소개팅 자리에 보인다 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { toast } from '@/shared/ui/toast/toastStore';
import { formatDate } from '@/shared/utils/date';
import { useAppealDating, useCancelDating, useRequestDating } from '../hooks/useAccount';
import type { DatingApplication } from '../model/types';
import { AppealForm } from './AppealForm';

export interface DatingApplicationCardProps {
  application: DatingApplication;
  canChoose: boolean;
  /** 신청하기 전에 확인한다. 필수 항목이 모자라면 false 를 돌려주고 안내는 부른 쪽이 한다 */
  onBeforeRequest: () => boolean;
}

export function DatingApplicationCard(props: DatingApplicationCardProps) {
  const { application, canChoose, onBeforeRequest } = props;
  const { t } = useTranslation('member');
  const request = useRequestDating(canChoose);
  const cancel = useCancelDating();
  const appeal = useAppealDating();
  const [today] = useState(() => formatDate(new Date()));
  const { status, rejectType, rejectedReason, reapplyAvailableOn, appealStatus } = application;
  const isRejected = status === 'REJECTED';
  const isPermanent = isRejected && rejectType === 'PERMANENT';
  const isTooEarly = isRejected && !!reapplyAvailableOn && today < reapplyAvailableOn;

  const submit = () => {
    if (!onBeforeRequest()) return;
    request.mutate(undefined, { onSuccess: () => toast.success(t('dating.requested')) });
  };

  const confirmCancel = async () => {
    const isConfirmed = await dialog.confirm({
      title: t('dating.cancel'),
      message: t('dating.cancelConfirm'),
      confirmText: t('dating.cancel'),
    });
    if (!isConfirmed) return;
    cancel.mutate(undefined, { onSuccess: () => toast.success(t('dating.cancelled')) });
  };

  const message = () => {
    if (status === 'WAITING') return t('dating.waiting');
    if (isPermanent) return t('approval.PERMANENT');
    if (isRejected && rejectType === 'DAYS30') {
      return t('approval.DAYS30', { date: reapplyAvailableOn });
    }
    return isRejected ? t('approval.REJECTED.message') : t('dating.needed');
  };

  return (
    <View className="gap-3 pb-2">
      {isRejected && (
        <Text className="text-base font-semibold text-foreground">{t('dating.rejected')}</Text>
      )}
      <Text className="text-sm leading-5 text-muted-foreground">{message()}</Text>
      {isRejected && rejectedReason && (
        <Text className="text-base leading-6 text-foreground">
          {t('approval.reason')}: {rejectedReason}
        </Text>
      )}
      {status === 'WAITING' && (
        <Button variant="outline" loading={cancel.isPending} onPress={() => void confirmCancel()}>
          {t('dating.cancel')}
        </Button>
      )}
      {status !== 'WAITING' && !isPermanent && (
        <Button disabled={isTooEarly} loading={request.isPending} onPress={submit}>
          {isRejected ? t('approval.request') : t('dating.request')}
        </Button>
      )}
      {isPermanent &&
        (appealStatus ? (
          <Text className="text-base text-foreground">{t(`approval.appeal.${appealStatus}`)}</Text>
        ) : (
          <AppealForm send={appeal.mutateAsync} isSending={appeal.isPending} />
        ))}
    </View>
  );
}
