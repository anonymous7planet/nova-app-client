import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PagedList } from '@/shared/ui/PagedList';
import { useInquiries } from '../hooks/useSupport';
import type { InquirySummary } from '../model/types';

export function InquiryList() {
  const { t } = useTranslation('support');
  return (
    <PagedList
      query={useInquiries()}
      keyOf={(inquiry) => inquiry.inquiryId}
      renderRow={(inquiry) => <InquiryRow inquiry={inquiry} />}
      empty={<EmptyState icon="chatbox-outline" message={t('inquiry.empty')} />}
    />
  );
}

function InquiryRow({ inquiry }: { inquiry: InquirySummary }) {
  const { t } = useTranslation('support');
  const router = useRouter();
  const format = useFormatter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/inquiries/${inquiry.inquiryId}`)}
      className="gap-1.5 border-b border-border px-4 py-4 active:bg-muted"
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-muted-foreground">
          {t(`inquiry.category.${inquiry.category}`, inquiry.category)} ·{' '}
          {format.date(inquiry.inquiredAt)}
        </Text>
        <Badge tone={inquiry.status === 'ANSWERED' ? 'success' : 'muted'}>
          {t(`inquiry.status.${inquiry.status}`)}
        </Badge>
      </View>
      <Text numberOfLines={2} className="text-base font-medium text-foreground">
        {inquiry.title}
      </Text>
    </Pressable>
  );
}
