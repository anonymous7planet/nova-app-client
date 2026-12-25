/** 대화 입력칸: 사진 버튼, 글, 보내기 버튼 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { MAX_FILE_BYTES, PHOTO_TYPES, pickImages, type PickedFile } from '@/shared/files';
import { Icon } from '@/shared/ui/Icon';
import { Input } from '@/shared/ui/Input';
import { Spinner } from '@/shared/ui/Spinner';
import { toast } from '@/shared/ui/toast/toastStore';
import { cn } from '@/shared/utils/cn';

const MAX_LENGTH = 1000;

export interface MessageComposerProps {
  onSend: (content: string) => Promise<unknown>;
  onSendImage: (image: PickedFile) => void;
  isSending: boolean;
}

export function MessageComposer({ onSend, onSendImage, isSending }: MessageComposerProps) {
  const { t } = useTranslation('chat');
  const [text, setText] = useState('');
  const canSend = text.trim() !== '' && !isSending;

  const send = async () => {
    if (!canSend) return;
    try {
      await onSend(text.trim());
      setText('');
    } catch {
      // 쓴 글을 남겨 두어 다시 보낼 수 있게 한다. 오류 문구는 공통 처리기가 보여 준다
    }
  };

  const chooseImage = async () => {
    const [image] = await pickImages(1);
    if (!image) return;
    if (!PHOTO_TYPES.includes(image.type)) toast.error(t('composer.photoType'));
    else if (image.size > MAX_FILE_BYTES) toast.error(t('composer.photoSize'));
    else onSendImage(image);
  };

  return (
    <View className="w-full max-w-lg flex-row items-end gap-1 self-center border-t border-border bg-card px-2 py-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('composer.photo')}
        accessibilityState={{ disabled: isSending }}
        disabled={isSending}
        onPress={() => void chooseImage()}
        className="h-12 w-12 items-center justify-center"
      >
        <Icon name="image-outline" className="text-muted-foreground" />
      </Pressable>
      <Input
        value={text}
        onChangeText={setText}
        accessibilityLabel={t('composer.label')}
        placeholder={t('composer.placeholder')}
        maxLength={MAX_LENGTH}
        multiline
        // 보내는 동안 쓴 글이 성공 뒤에 함께 지워지지 않게 한다
        editable={!isSending}
        className="h-auto max-h-32 min-h-12 flex-1 rounded-3xl bg-background px-4 py-3"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('composer.send')}
        accessibilityState={{ disabled: !canSend, busy: isSending }}
        disabled={!canSend}
        onPress={() => void send()}
        className={cn(
          'h-12 w-12 items-center justify-center rounded-full bg-primary',
          !canSend && 'opacity-40',
        )}
      >
        {isSending ? (
          <Spinner size="small" className="text-primary-foreground" />
        ) : (
          <Icon name="send" size={20} className="text-primary-foreground" />
        )}
      </Pressable>
    </View>
  );
}
