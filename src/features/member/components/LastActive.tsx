/** 접속 표시 (오늘 / 3일 이내 / 1주일 이내). 사진 위에 얹으므로 흰 글씨다. 정확한 시각은 알 수 없다 */
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import type { MemberCard } from '../model/types';

export function LastActive({ value }: { value: MemberCard['lastActive'] }) {
  const { t } = useTranslation('member');
  if (!value) return null;
  return (
    <View className="mt-1 flex-row items-center gap-1.5">
      <View className="h-2 w-2 rounded-full bg-green-400" />
      <Text className="text-sm text-white">{t(`lastActive.${value}`)}</Text>
    </View>
  );
}
