import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PagedList } from '@/shared/ui/PagedList';
import { useNotices } from '../hooks/useSupport';
import type { NoticeSummary } from '../model/types';

export function NoticeList() {
  const { t } = useTranslation('support');
  return (
    <PagedList
      query={useNotices()}
      keyOf={(notice) => notice.noticeId}
      renderRow={(notice) => <NoticeRow notice={notice} />}
      empty={<EmptyState icon="megaphone-outline" message={t('notice.empty')} />}
    />
  );
}

function NoticeRow({ notice }: { notice: NoticeSummary }) {
  const { t } = useTranslation('support');
  const router = useRouter();
  const format = useFormatter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/notices/${notice.noticeId}`)}
      className="gap-1.5 border-b border-border px-4 py-4 active:bg-muted"
    >
      <View className="flex-row items-center gap-2">
        {notice.pinned && <Badge>{t('notice.pinned')}</Badge>}
        <Text className="text-xs text-muted-foreground">{format.date(notice.publishAt)}</Text>
      </View>
      <Text numberOfLines={2} className="text-base font-medium text-foreground">
        {notice.title}
      </Text>
    </Pressable>
  );
}
