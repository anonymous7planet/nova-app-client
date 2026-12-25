/** 이름·설명 옆에 켜고 끄는 스위치가 있는 줄 */
import { Switch, Text, View } from 'react-native';
import { useThemeColors } from '@/shared/theme';

export interface SwitchRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function SwitchRow({ label, description, value, onValueChange, disabled }: SwitchRowProps) {
  const colors = useThemeColors();
  return (
    <View className="min-h-14 flex-row items-center gap-3">
      <View className="flex-1">
        <Text className="text-base text-foreground">{label}</Text>
        {description && <Text className="text-sm text-muted-foreground">{description}</Text>}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.input, true: colors.primary }}
        thumbColor={colors.card}
      />
    </View>
  );
}
