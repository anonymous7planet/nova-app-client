/** 선택 약관(위치기반·마케팅) 스위치. 누르면 바로 저장한다 */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import type { Agreements } from '@/features/profile';
import { fromYesNo } from '@/shared/api/codes';
import { SwitchRow } from '@/shared/ui/SwitchRow';
import { useUpdateAgreements } from '../hooks/useAccount';

export function AgreementSettings({ agreements }: { agreements: Agreements }) {
  const { t } = useTranslation();
  const update = useUpdateAgreements();
  const current = {
    isLocationAgreed: fromYesNo(agreements.isLocationAgreed),
    isMarketingAgreed: fromYesNo(agreements.isMarketingAgreed),
  };
  // 저장하는 동안에는 보낸 값을 보여 준다. 실패하면 원래 값으로 돌아간다
  const shown = update.isPending ? update.variables : current;

  return (
    <View className="gap-2">
      <SwitchRow
        label={t('settings.agreements.location')}
        description={t('settings.agreements.locationDesc')}
        value={shown.isLocationAgreed}
        disabled={update.isPending}
        onValueChange={(isLocationAgreed) => update.mutate({ ...current, isLocationAgreed })}
      />
      <SwitchRow
        label={t('settings.agreements.marketing')}
        description={t('settings.agreements.marketingDesc')}
        value={shown.isMarketingAgreed}
        disabled={update.isPending}
        onValueChange={(isMarketingAgreed) => update.mutate({ ...current, isMarketingAgreed })}
      />
    </View>
  );
}
