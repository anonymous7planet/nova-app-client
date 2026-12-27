/** 내 사진을 옆으로 넘겨 본다. 대표와 증명사진을 표시하고, 다른 사진을 증명사진으로 정할 수 있다 */
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { fromYesNo } from '@/shared/api/codes';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Badge } from '@/shared/ui/Badge';
import { QueryView } from '@/shared/ui/QueryView';
import { toast } from '@/shared/ui/toast/toastStore';
import { useMyProfileImages, useSetIdPhoto } from '../hooks/useProfileImages';

export function PhotoStrip() {
  const { t } = useTranslation('auth');
  const query = useMyProfileImages();
  const setIdPhoto = useSetIdPhoto();

  return (
    <QueryView query={query}>
      {(images) =>
        images.length === 0 ? (
          <Text className="text-sm text-muted-foreground">{t('photo.empty')}</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {images.map((image, index) => (
                <View key={image.imageId} className="w-24 gap-1">
                  <AuthImage
                    url={image.url}
                    label={t('photo.view', { number: index + 1 })}
                    className="h-28 w-24 rounded-xl"
                  />
                  {fromYesNo(image.isMain) && (
                    <Badge tone="primary" className="absolute left-1.5 top-1.5">
                      {t('photo.main')}
                    </Badge>
                  )}
                  {fromYesNo(image.isIdPhoto) ? (
                    <View className="min-h-12 items-center justify-center">
                      <Badge tone="success" className="self-center">
                        {t('photo.idPhoto')}
                      </Badge>
                    </View>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('photo.setIdPhotoLabel', { number: index + 1 })}
                      accessibilityState={{ disabled: setIdPhoto.isPending }}
                      disabled={setIdPhoto.isPending}
                      onPress={() =>
                        setIdPhoto.mutate(image.imageId, {
                          onSuccess: () => toast.success(t('photo.idPhotoSet')),
                        })
                      }
                      className="min-h-12 items-center justify-center rounded-lg border border-border bg-card px-1 active:bg-muted"
                    >
                      <Text className="text-center text-xs text-foreground">
                        {t('photo.setIdPhoto')}
                      </Text>
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          </ScrollView>
        )
      }
    </QueryView>
  );
}
