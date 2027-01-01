/** 가입 사진 3~5장. 첫 장이 대표 사진이고, 다른 사진을 누르면 대표가 된다 */
import { Image } from 'expo-image';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { PROFILE_IMAGE_MAX, PROFILE_IMAGE_MIN } from '@/features/photo';
import { pickImages, type PickedFile } from '@/shared/files';
import { Badge } from '@/shared/ui/Badge';
import { FormField } from '@/shared/ui/FormField';
import { Icon } from '@/shared/ui/Icon';
import { cn } from '@/shared/utils/cn';

const TILE = 'h-28 w-24 overflow-hidden rounded-xl';

export function PhotoField() {
  const { t } = useTranslation('auth');
  const { field, fieldState } = useController({ name: 'photos' });
  const photos = field.value as PickedFile[];
  const remaining = PROFILE_IMAGE_MAX - photos.length;

  const add = async () => {
    const picked = await pickImages(remaining);
    const added = picked.filter(({ uri }) => !photos.some((photo) => photo.uri === uri));
    if (added.length > 0) field.onChange([...photos, ...added]);
  };
  const others = (uri: string) => photos.filter((photo) => photo.uri !== uri);

  return (
    <FormField label={t('signup.field.photos')} error={fieldState.error?.message} required>
      <View className="flex-row flex-wrap gap-2">
        {photos.map((photo, index) => {
          const number = index + 1;
          return (
            <View key={photo.uri}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('signup.photo.setMain', { number })}
                disabled={index === 0}
                onPress={() => field.onChange([photo, ...others(photo.uri)])}
                className={cn(TILE, 'border border-border active:opacity-60')}
              >
                <Image
                  source={{ uri: photo.uri }}
                  accessibilityLabel={t('photo.preview', { number })}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover"
                />
              </Pressable>
              {index === 0 && (
                <Badge tone="primary" className="absolute bottom-1 left-1">
                  {t('photo.main')}
                </Badge>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('photo.removeLabel', { number })}
                onPress={() => field.onChange(others(photo.uri))}
                className="absolute right-0 top-0 h-11 w-11 items-center justify-center active:opacity-60"
              >
                <View className="h-7 w-7 items-center justify-center rounded-full bg-black/60">
                  <Icon name="close" size={16} className="text-white" />
                </View>
              </Pressable>
            </View>
          );
        })}
        {remaining > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('signup.photo.add')}
            onPress={() => void add()}
            className={cn(
              TILE,
              'items-center justify-center gap-1 border-2 border-dashed border-input active:opacity-60',
              fieldState.error && 'border-danger',
            )}
          >
            <Icon name="add" size={28} className="text-primary" />
            <Text className="text-xs text-muted-foreground">
              {photos.length}/{PROFILE_IMAGE_MAX}
            </Text>
          </Pressable>
        )}
      </View>
      <Text className="mt-2 text-sm text-muted-foreground">
        {t('signup.photo.hint', { min: PROFILE_IMAGE_MIN, max: PROFILE_IMAGE_MAX })}
      </Text>
    </FormField>
  );
}
