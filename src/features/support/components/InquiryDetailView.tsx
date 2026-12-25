/** 문의 내용, 첨부 파일, 답변. 서버 글은 글자로만 보여 준다 */
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { downloadProtectedFile } from '@/shared/files';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { AuthImage } from '@/shared/ui/AuthImage';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { Icon } from '@/shared/ui/Icon';
import { Notice } from '@/shared/ui/Notice';
import { toast } from '@/shared/ui/toast/toastStore';
import { formatBytes } from '@/shared/utils/number';
import type { InquiryDetail, InquiryFile } from '../model/types';

export function InquiryDetailView({ inquiry }: { inquiry: InquiryDetail }) {
  const { t } = useTranslation('support');
  const format = useFormatter();
  const { summary, content, files, answer } = inquiry;

  return (
    <>
      <View className="gap-2">
        <Badge tone={summary.status === 'ANSWERED' ? 'success' : 'muted'}>
          {t(`inquiry.status.${summary.status}`)}
        </Badge>
        <Text accessibilityRole="header" className="text-xl font-bold text-foreground">
          {summary.title}
        </Text>
        <Text className="text-sm text-muted-foreground">
          {t(`inquiry.category.${summary.category}`, summary.category)} ·{' '}
          {format.dateTime(summary.inquiredAt)}
        </Text>
      </View>
      <Card>
        <Text selectable className="text-base leading-6 text-foreground">
          {content}
        </Text>
      </Card>
      {files.length > 0 && (
        <Card title={t('inquiry.files')} className="gap-3">
          {files.map((file) => (
            <Attachment key={file.fileId} file={file} />
          ))}
        </Card>
      )}
      {answer === null ? (
        <Notice items={[t('inquiry.waiting')]} />
      ) : (
        <Card title={t('inquiry.answer')} className="border-primary">
          <Text selectable className="text-base leading-6 text-foreground">
            {answer}
          </Text>
          <Text className="mt-3 text-sm text-muted-foreground">
            {format.dateTime(summary.answeredAt)}
          </Text>
        </Card>
      )}
    </>
  );
}

function Attachment({ file }: { file: InquiryFile }) {
  const { t } = useTranslation('support');
  const download = useMutation({
    mutationFn: () => downloadProtectedFile(file.url, file.fileName),
    onError: () => toast.error(t('inquiry.downloadFailed')),
    // 파일 받기 오류에는 서버 문구가 없어 여기서 안내한다
    meta: { skipGlobalErrorHandler: true },
  });

  if (file.image) {
    return (
      <AuthImage
        url={file.url}
        label={file.fileName}
        contentFit="contain"
        fallbackIcon="image-outline"
        className="h-64 w-full rounded-lg"
      />
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('inquiry.download', { name: file.fileName })}
      accessibilityState={{ busy: download.isPending }}
      disabled={download.isPending}
      onPress={() => download.mutate()}
      className="min-h-12 flex-row items-center gap-3 rounded-lg bg-muted px-3 active:opacity-60"
    >
      <Icon name="download-outline" size={20} className="text-primary" />
      <Text numberOfLines={1} className="flex-1 text-sm text-foreground">
        {file.fileName}
      </Text>
      <Text className="text-xs text-muted-foreground">{formatBytes(file.size)}</Text>
    </Pressable>
  );
}
