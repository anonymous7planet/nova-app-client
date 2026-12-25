/** 화면 안에서 목록을 바꾸는 탭 (친구 / 받은 요청 / 보낸 요청) */
import { Pressable, Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { Badge } from './Badge';

export interface SegmentedTabsProps<T extends string> {
  tabs: readonly { value: T; label: string; count?: number }[];
  value: T;
  onValueChange: (value: T) => void;
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onValueChange,
}: SegmentedTabsProps<T>) {
  return (
    <View accessibilityRole="tablist" className="flex-row rounded-xl bg-muted p-1">
      {tabs.map((tab) => {
        const isSelected = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            accessibilityRole="tab"
            accessibilityLabel={tab.count ? `${tab.label} ${tab.count}` : tab.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onValueChange(tab.value)}
            className={cn(
              'min-h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-lg',
              isSelected && 'bg-card',
            )}
          >
            <Text
              className={cn(
                'text-sm font-medium text-muted-foreground',
                isSelected && 'font-semibold text-foreground',
              )}
            >
              {tab.label}
            </Text>
            {!!tab.count && (
              <Badge tone="danger" className="self-center px-1.5">
                {tab.count}
              </Badge>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
