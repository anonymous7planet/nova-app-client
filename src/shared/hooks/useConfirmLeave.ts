import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { dialog } from '@/shared/ui/dialog/dialogStore';

/**
 * 고친 내용이 있는데 화면을 나가려 하면 한 번 묻는다.
 *
 * @returns 저장한 뒤처럼 묻지 않고 나가도 될 때 부르는 함수
 * @example
 * const allowLeave = useConfirmLeave(form.formState.isDirty);
 */
export function useConfirmLeave(isDirty: boolean): () => void {
  const { t } = useTranslation();
  const [canLeave, setCanLeave] = useState(false);

  const stopPreventing = usePreventRemove(isDirty && !canLeave, ({ repeat }) => {
    const options = {
      title: t('leave.title'),
      message: t('leave.message'),
      confirmText: t('leave.confirm'),
    };
    void dialog.confirm(options).then((isConfirmed) => {
      if (!isConfirmed) return;
      setCanLeave(true);
      repeat();
    });
  });

  return () => {
    setCanLeave(true);
    stopPreventing();
  };
}
