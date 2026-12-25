/** 이름과 값을 한 줄에 보여 준다 */
import { Text, View } from 'react-native';

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-4 py-1">
      <Text className="text-sm text-muted-foreground">{label}</Text>
      <Text className="shrink text-right text-sm text-foreground">{value || '-'}</Text>
    </View>
  );
}
