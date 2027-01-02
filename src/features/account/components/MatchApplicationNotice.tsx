/** 맞선 신청 상태. 신청은 서류·보증금 기능이 생기기 전까지 서버에서 닫혀 있어 안내만 한다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import type { DatingApplication } from '../model/types';

export function MatchApplicationNotice({ application }: { application?: DatingApplication }) {
  const { t } = useTranslation('member');
  const status = application?.status;
  const key = status === 'WAITING' ? 'waiting' : status === 'REJECTED' ? 'rejected' : 'closed';

  return (
    <View className="gap-2 pb-2">
      <Text className="text-sm leading-5 text-muted-foreground">{t(`match.${key}`)}</Text>
      {status === 'REJECTED' && application?.rejectedReason && (
        <Text className="text-base leading-6 text-foreground">
          {t('approval.reason')}: {application.rejectedReason}
        </Text>
      )}
    </View>
  );
}
