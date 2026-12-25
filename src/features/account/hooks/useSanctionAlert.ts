/**
 * 새 제재가 있으면 앱을 열 때 한 번 알려 준다.
 *
 * 경고는 알림이 따로 가지 않는다. 알려 준 번호는 기기에 저장해 같은 안내를 다시 띄우지 않는다.
 */
import { useQuery } from '@tanstack/react-query';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { localStore } from '@/shared/storage';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accountApi } from '../api/accountApi';
import type { Sanction } from '../model/types';
import { accountKeys } from './useAccount';

const SEEN_KEY = 'sanction.seenIds';

export function useSanctionAlert(onOpen: () => void): void {
  const { t } = useTranslation('member');
  const { data } = useQuery({
    queryKey: accountKeys.sanctions,
    queryFn: accountApi.getSanctions,
    // 홈 화면의 부가 기능이라 실패해도 오류창을 띄우지 않는다. 다음에 열 때 다시 확인한다
    meta: { skipGlobalErrorHandler: true },
  });

  // 데이터가 새로 왔을 때만 확인한다. 언어나 화면이 바뀐다고 다시 확인하지 않는다
  const alertUnseen = useEffectEvent((sanctions: readonly Sanction[]) => {
    const seen = localStore.get<number[]>(SEEN_KEY) ?? [];
    const unseen = sanctions.filter(({ sanctionId }) => !seen.includes(sanctionId));
    if (unseen.length === 0) return;
    localStore.set(SEEN_KEY, [...seen, ...unseen.map(({ sanctionId }) => sanctionId)]);
    void dialog
      .confirm({
        title: t('sanction.alertTitle'),
        message: t('sanction.alertMessage'),
        confirmText: t('sanction.alertOpen'),
      })
      .then((isConfirmed) => isConfirmed && onOpen());
  });
  useEffect(() => {
    if (data) alertUnseen(data.sanctions);
  }, [data]);
}
