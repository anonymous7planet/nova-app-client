/** 화면 위쪽 배너 (최대 2개) */
import { Pressable, Text, View } from 'react-native';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Icon } from '@/shared/ui/Icon';
import { useDisplays, useOpenLink } from '../hooks/useDisplays';
import { imageUrlOf } from '../model/types';

export function DisplayBanners() {
  const { data } = useDisplays();
  const openLink = useOpenLink();

  return data?.banners.map((banner) => {
    const { displayId, title, content, linkUrl } = banner;
    const imageUrl = imageUrlOf(banner);
    return (
      <Pressable
        key={displayId}
        accessibilityRole={linkUrl ? 'button' : imageUrl ? 'image' : 'text'}
        accessibilityLabel={imageUrl ? title : undefined}
        disabled={!linkUrl}
        onPress={() => linkUrl && openLink(linkUrl)}
        className={
          imageUrl
            ? 'overflow-hidden rounded-2xl active:opacity-70'
            : 'flex-row items-center gap-3 rounded-2xl bg-primary/10 p-4 active:opacity-70'
        }
      >
        {imageUrl ? (
          <AuthImage
            url={imageUrl}
            label={title}
            contentFit="contain"
            fallbackIcon="image-outline"
            className="aspect-[4/1] w-full"
          />
        ) : (
          <>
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
          </>
        )}
      </Pressable>
    );
  });
}
