/**
 * 파일 첨부 칸: 사진 앨범이나 파일 앱에서 고르고, 고른 파일을 목록으로 보여 준다.
 *
 * 크기(10MB)와 개수는 여기서 막고, 형식은 `validate` 로 막는다. 서버도 다시 검사한다.
 *
 * @example <FileAttachments files={files} onChange={setFiles} max={3} />
 */
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { MAX_FILE_BYTES, pickDocuments, pickImages, type PickedFile } from '@/shared/files';
import { formatBytes } from '@/shared/utils/number';
import { Button } from './Button';
import { Icon } from './Icon';
import { toast } from './toast/toastStore';

export interface FileAttachmentsProps {
  files: readonly PickedFile[];
  onChange: (files: PickedFile[]) => void;
  max: number;
  /** 받을 수 있는 파일인지 */
  accepts?: (file: PickedFile) => boolean;
}

export function FileAttachments({
  files,
  onChange,
  max,
  accepts = () => true,
}: FileAttachmentsProps) {
  const { t } = useTranslation();
  const remaining = max - files.length;

  const add = async (pick: (limit: number) => Promise<PickedFile[]>) => {
    const picked = await pick(remaining);
    const allowed = picked.filter((file) => accepts(file) && file.size <= MAX_FILE_BYTES);
    if (picked.some((file) => !accepts(file))) toast.error(t('file.notAllowed'));
    else if (allowed.length < picked.length) toast.error(t('file.tooLarge'));
    if (allowed.length > 0) onChange([...files, ...allowed]);
  };

  return (
    <View className="gap-2">
      {files.map((file, index) => (
        <View
          key={file.uri}
          className="min-h-12 flex-row items-center gap-3 rounded-lg bg-muted pl-3"
        >
          <Icon
            name={file.type.startsWith('image/') ? 'image-outline' : 'document-outline'}
            size={20}
            className="text-muted-foreground"
          />
          <Text numberOfLines={1} className="flex-1 text-sm text-foreground">
            {file.name}
          </Text>
          {file.size > 0 && (
            <Text className="text-xs text-muted-foreground">{formatBytes(file.size)}</Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('file.remove', { name: file.name })}
            onPress={() => onChange(files.filter((_, i) => i !== index))}
            className="h-12 w-12 items-center justify-center"
          >
            <Icon name="close" size={18} className="text-muted-foreground" />
          </Pressable>
        </View>
      ))}
      {remaining > 0 && (
        <View className="flex-row gap-2">
          <Button variant="outline" className="flex-1" onPress={() => void add(pickImages)}>
            {t('file.addPhoto')}
          </Button>
          <Button variant="outline" className="flex-1" onPress={() => void add(pickDocuments)}>
            {t('file.addFile')}
          </Button>
        </View>
      )}
      <Text className="text-xs text-muted-foreground">
        {t('file.hint', { count: files.length, max })}
      </Text>
    </View>
  );
}
