/** 내 사진을 옆으로 넘겨 본다. 첫 장에 "대표" 를 표시한다 */
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { fromYesNo } from '@/shared/api/codes';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Badge } from '@/shared/ui/Badge';
import { QueryView } from '@/shared/ui/QueryView';
import { useMyProfileImages } from '../hooks/useProfileImages';

export function PhotoStrip() {
  const { t } = useTranslation('auth');
  const query = useMyProfileImages();

  return (
    <QueryView query={query}>
      {(images) =>
        images.length === 0 ? (
          <Text className="text-sm text-muted-foreground">{t('photo.empty')}</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {images.map((image, index) => (
                <View key={image.imageId}>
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
                </View>
              ))}
            </View>
          </ScrollView>
        )
      }
    </QueryView>
  );
}
