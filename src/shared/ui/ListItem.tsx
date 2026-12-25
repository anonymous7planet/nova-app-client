/** 누르면 다른 화면으로 가는 메뉴 한 줄 */
import { Pressable, Text } from 'react-native';
import { Badge } from './Badge';
import { Icon, type IconProps } from './Icon';

export interface ListItemProps {
  icon: IconProps['name'];
  label: string;
  /** 오른쪽 작은 글자 (상태 등) */
  value?: string;
  onPress: () => void;
}

export function ListItem({ icon, label, value, onPress }: ListItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 active:opacity-60"
    >
      <Icon name={icon} size={22} className="text-primary" />
      <Text className="flex-1 text-base text-foreground">{label}</Text>
      {value && <Badge className="self-center">{value}</Badge>}
      <Icon name="chevron-forward" size={18} className="text-muted-foreground" />
    </Pressable>
  );
}
