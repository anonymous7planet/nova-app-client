/** 가입 사진 1장. 대표 사진이 된다. 더 올리거나 바꾸는 것은 가입한 뒤 사진 화면에서 한다 */
import { Image } from 'expo-image';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { pickImages, type PickedFile } from '@/shared/files';
import { FormField } from '@/shared/ui/FormField';
import { Icon } from '@/shared/ui/Icon';
import { cn } from '@/shared/utils/cn';

export function PhotoField() {
  const { t } = useTranslation('auth');
  const { field, fieldState } = useController({ name: 'photo' });
  const photo = field.value as PickedFile | null;

  const pick = async () => {
    const [picked] = await pickImages(1);
    if (picked) field.onChange(picked);
  };

  return (
    <FormField label={t('signup.field.photo')} error={fieldState.error?.message} required>
      <View className="flex-row items-center gap-4">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(photo ? 'signup.photo.change' : 'signup.photo.add')}
          onPress={() => void pick()}
          className={cn(
            'h-32 w-28 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-input active:opacity-60',
            photo && 'border-solid border-border',
            fieldState.error && 'border-danger',
          )}
        >
          {photo ? (
            <Image
              source={{ uri: photo.uri }}
              accessibilityLabel={t('signup.photo.preview')}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
            />
          ) : (
            <Icon name="add" size={32} className="text-primary" />
          )}
        </Pressable>
        <View className="flex-1 gap-1">
          <Text className="text-sm text-muted-foreground">{t('signup.photo.hint')}</Text>
          {photo && (
            <Text className="text-sm text-muted-foreground">{t('signup.photo.changeHint')}</Text>
          )}
        </View>
      </View>
    </FormField>
  );
}
