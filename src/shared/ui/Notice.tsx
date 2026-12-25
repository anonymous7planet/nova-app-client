/** 눈에 띄어야 하는 안내 상자. `items` 는 점 목록으로 보여 준다 */
import { Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';
import { Icon } from './Icon';

export interface NoticeProps {
  tone?: 'info' | 'warning';
  title?: string;
  items: readonly string[];
}

export function Notice({ tone = 'info', title, items }: NoticeProps) {
  const color = tone === 'warning' ? 'text-warning' : 'text-primary';
  return (
    <View
      className={cn(
        'flex-row gap-3 rounded-xl p-4',
        tone === 'warning' ? 'bg-warning/10' : 'bg-primary/10',
      )}
    >
      <Icon
        name={tone === 'warning' ? 'warning-outline' : 'information-circle-outline'}
        size={20}
        className={color}
      />
      <View className="flex-1 gap-1">
        {title && <Text className={cn('text-sm font-semibold', color)}>{title}</Text>}
        {items.map((item) => (
          <Text key={item} className="text-sm leading-5 text-foreground">
            {items.length > 1 ? `· ${item}` : item}
          </Text>
        ))}
      </View>
    </View>
  );
}
