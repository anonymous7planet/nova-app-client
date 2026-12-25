/** 말풍선 하나. 내 글은 오른쪽, 상대 글은 왼쪽. 서버 글은 글자로만 보여 준다 */
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { AuthImage } from '@/shared/ui/AuthImage';
import { cn } from '@/shared/utils/cn';
import { DATE_FORMAT, formatDate } from '@/shared/utils/date';
import type { MessageItem } from '../model/conversation';

export interface MessageBubbleProps {
  item: MessageItem;
  onOpenImage: (url: string) => void;
}

export function MessageBubble({ item, onOpenImage }: MessageBubbleProps) {
  const { t } = useTranslation('chat');
  const { message, dateLabel, isRead } = item;
  const { mine, content, imageUrl, sentAt } = message;

  return (
    <View>
      {dateLabel && (
        <Text className="my-4 self-center rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
          {dateLabel}
        </Text>
      )}
      <View className={cn('my-1 flex-row items-end gap-1.5', mine && 'flex-row-reverse')}>
        {imageUrl ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('message.openPhoto')}
            onPress={() => onOpenImage(imageUrl)}
          >
            <AuthImage
              url={imageUrl}
              label={t('message.photo')}
              fallbackIcon="image-outline"
              className="h-56 w-56 rounded-2xl"
            />
          </Pressable>
        ) : (
          <View
            className={cn(
              'max-w-[75%] rounded-2xl px-4 py-2.5',
              mine ? 'rounded-br-md bg-primary' : 'rounded-bl-md border border-border bg-card',
            )}
          >
            <Text
              selectable
              className={cn(
                'text-base leading-6',
                mine ? 'text-primary-foreground' : 'text-foreground',
              )}
            >
              {content}
            </Text>
          </View>
        )}
        <View className={cn(mine && 'items-end')}>
          {isRead && <Text className="text-xs text-primary">{t('message.read')}</Text>}
          <Text className="text-xs text-muted-foreground">
            {formatDate(sentAt, DATE_FORMAT.TIME)}
          </Text>
        </View>
      </View>
    </View>
  );
}
