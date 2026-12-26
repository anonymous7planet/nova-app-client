/**
 * 프로필 사진 고르기 → 순서 바꾸기 → 올리기
 *
 * 전체 교체라서 지금 사진 중 일부만 남길 수는 없다. 첫 장이 대표 사진이 된다.
 */
import { Image } from 'expo-image';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { pickImages, type PickedFile } from '@/shared/files';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Icon, type IconProps } from '@/shared/ui/Icon';
import { useUploadProfileImages } from '../hooks/useProfileImages';
import {
  minProfileImages,
  moveItem,
  PROFILE_IMAGE_MAX,
  validateProfileImages,
} from '../model/profileImage';

export interface ProfileImageUploaderProps {
  /** 소개팅/맞선을 켠 회원은 사진이 더 많이 필요하다 */
  isDatingEnabled: boolean;
  onUploaded: () => void;
}

export function ProfileImageUploader({ isDatingEnabled, onUploaded }: ProfileImageUploaderProps) {
  const { t } = useTranslation('auth');
  const upload = useUploadProfileImages();
  const [files, setFiles] = useState<PickedFile[]>([]);
  const min = minProfileImages(isDatingEnabled);
  const range = { min, max: PROFILE_IMAGE_MAX };
  const error = files.length > 0 ? validateProfileImages(files, min) : null;
  const remaining = PROFILE_IMAGE_MAX - files.length;

  const add = async () => {
    const picked = await pickImages(remaining);
    if (picked.length > 0) setFiles((current) => [...current, ...picked]);
  };

  const submit = async () => {
    try {
      await upload.mutateAsync(files);
    } catch {
      return; // 오류 문구는 공통 처리기가 보여 준다
    }
    onUploaded();
  };

  return (
    <View className="gap-3">
      <Text className="text-sm leading-5 text-muted-foreground">
        {t('photo.hint', range)}
        {!isDatingEnabled && ` ${t('photo.datingHint', { min: minProfileImages(true) })}`}
      </Text>

      {files.map((file, index) => {
        const number = index + 1;
        return (
          <View
            key={file.uri}
            className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-2"
          >
            <Image
              source={{ uri: file.uri }}
              accessibilityLabel={t('photo.preview', { number })}
              style={{ width: 72, height: 88, borderRadius: 10 }}
              contentFit="cover"
            />
            <View className="flex-1">
              {index === 0 ? (
                <Badge tone="primary">{t('photo.main')}</Badge>
              ) : (
                <Text className="text-sm text-muted-foreground">{t('photo.view', { number })}</Text>
              )}
            </View>
            <PhotoButton
              icon="arrow-up"
              label={t('photo.moveUp', { number })}
              disabled={index === 0}
              onPress={() => setFiles(moveItem(files, index, -1))}
            />
            <PhotoButton
              icon="arrow-down"
              label={t('photo.moveDown', { number })}
              disabled={index === files.length - 1}
              onPress={() => setFiles(moveItem(files, index, 1))}
            />
            <PhotoButton
              icon="trash-outline"
              label={t('photo.removeLabel', { number })}
              onPress={() => setFiles(files.filter((_, i) => i !== index))}
            />
          </View>
        );
      })}

      {remaining > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('photo.add')}
          onPress={() => void add()}
          className="h-24 items-center justify-center gap-1 rounded-xl border-2 border-dashed border-input active:bg-muted"
        >
          <Icon name="images-outline" className="text-primary" />
          <Text className="text-sm text-muted-foreground">
            {t('photo.add')} ({files.length}/{PROFILE_IMAGE_MAX})
          </Text>
        </Pressable>
      )}

      {error && (
        <Text role="alert" className="text-sm text-danger">
          {t(`photo.error.${error}`, range)}
        </Text>
      )}
      <Button
        loading={upload.isPending}
        disabled={files.length === 0 || error !== null}
        onPress={() => void submit()}
      >
        {t('photo.upload', { count: files.length })}
      </Button>
    </View>
  );
}

interface PhotoButtonProps {
  icon: IconProps['name'];
  label: string;
  disabled?: boolean;
  onPress: () => void;
}

function PhotoButton({ icon, label, disabled = false, onPress }: PhotoButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`h-12 w-11 items-center justify-center ${disabled ? 'opacity-30' : ''}`}
    >
      <Icon name={icon} size={20} />
    </Pressable>
  );
}
