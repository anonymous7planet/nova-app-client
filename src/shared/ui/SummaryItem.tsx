/** 누르면 수정 화면으로 가는 묶음 한 줄: 이름, 지금 값의 요약, 남은 개수 */
import { Fragment, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Badge } from './Badge';
import { Icon, type IconProps } from './Icon';

export interface SummaryItemProps {
  icon: IconProps['name'];
  title: string;
  /** 지금 값. 빈 것은 빼고 가운뎃점으로 잇는다 */
  values: readonly ReactNode[];
  /** 값이 하나도 없을 때 */
  emptyText: string;
  /** 오른쪽 경고 표시 (예: "1개 남음") */
  warning?: string;
  onPress: () => void;
}

export function SummaryItem({
  icon,
  title,
  values,
  emptyText,
  warning,
  onPress,
}: SummaryItemProps) {
  const filled = values.filter(Boolean);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-16 flex-row items-center gap-3 py-2 active:opacity-60"
    >
      <Icon name={icon} size={22} className="text-primary" />
      <View className="flex-1">
        <Text className="text-base text-foreground">{title}</Text>
        <Text numberOfLines={1} className="text-sm text-muted-foreground">
          {filled.length === 0
            ? emptyText
            : filled.map((value, index) => (
                <Fragment key={index}>
                  {index > 0 && ' · '}
                  {value}
                </Fragment>
              ))}
        </Text>
      </View>
      {warning && (
        <Badge tone="warning" className="self-center">
          {warning}
        </Badge>
      )}
      <Icon name="chevron-forward" size={18} className="text-muted-foreground" />
    </Pressable>
  );
}
