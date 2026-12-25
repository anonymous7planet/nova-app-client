/** 화면 위쪽 배너 (최대 2개) */
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/shared/ui/Icon';
import { useDisplays, useOpenLink } from '../hooks/useDisplays';

export function DisplayBanners() {
  const { data } = useDisplays();
  const openLink = useOpenLink();

  return data?.banners.map(({ displayId, title, content, linkUrl }) => (
    <Pressable
      key={displayId}
      accessibilityRole={linkUrl ? 'button' : 'text'}
      disabled={!linkUrl}
      onPress={() => linkUrl && openLink(linkUrl)}
      className="flex-row items-center gap-3 rounded-2xl bg-primary/10 p-4 active:opacity-70"
    >
      <Icon name="megaphone-outline" size={20} className="text-primary" />
      <View className="flex-1">
        <Text className="text-sm font-semibold text-foreground">{title}</Text>
        {content && (
          <Text numberOfLines={2} className="text-sm text-muted-foreground">
            {content}
          </Text>
        )}
      </View>
      {linkUrl && <Icon name="chevron-forward" size={18} className="text-primary" />}
    </Pressable>
  ));
}
