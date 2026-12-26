/**
 * 화면 안에서 목록을 바꾸는 탭
 *
 * 탭이 두 단이면 위는 `segmented`(모드 전환), 아래는 `pill`(친구 / 받은 요청 / 보낸 요청)로 구분한다.
 */
import { Pressable, Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { Badge } from './Badge';

export interface SegmentedTabsProps<T extends string> {
  tabs: readonly {
    value: T;
    label: string;
    count?: number;
    /** 새 소식이 있다는 점. 화면을 읽어 주는 기능에는 이 문구로 알린다 */
    dotLabel?: string;
  }[];
  variant?: 'segmented' | 'pill';
  value: T;
  onValueChange: (value: T) => void;
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onValueChange,
  variant = 'segmented',
}: SegmentedTabsProps<T>) {
  const isPill = variant === 'pill';
  return (
    <View
      accessibilityRole="tablist"
      className={isPill ? 'flex-row flex-wrap gap-2' : 'flex-row rounded-xl bg-muted p-1'}
    >
      {tabs.map((tab) => {
        const isSelected = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            accessibilityRole="tab"
            accessibilityLabel={[tab.label, tab.count || undefined, tab.dotLabel]
              .filter(Boolean)
              .join(' ')}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onValueChange(tab.value)}
            className={cn(
              'min-h-11 flex-row items-center justify-center gap-1.5',
              isPill ? 'rounded-full border border-border bg-card px-4' : 'flex-1 rounded-lg',
              isSelected && (isPill ? 'border-primary bg-primary' : 'bg-card'),
            )}
          >
            <Text
              className={cn(
                'text-sm font-medium text-muted-foreground',
                isSelected && 'font-semibold',
                isSelected && (isPill ? 'text-primary-foreground' : 'text-foreground'),
              )}
            >
              {tab.label}
            </Text>
            {!!tab.count && (
              <Badge tone="danger" className="self-center px-1.5">
                {tab.count}
              </Badge>
            )}
            {tab.dotLabel && <View className="h-2 w-2 rounded-full bg-danger" />}
          </Pressable>
        );
      })}
    </View>
  );
}
