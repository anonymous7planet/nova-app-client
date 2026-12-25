/** 문의 내용과 답변 화면 (`/inquiries/{inquiryId}`) */
import { useLocalSearchParams } from 'expo-router';
import { InquiryDetailView, useInquiry } from '@/features/support';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function InquiryPage() {
  const inquiryId = Number(useLocalSearchParams<{ inquiryId: string }>().inquiryId);
  const inquiry = useInquiry(inquiryId);
  return (
    <Screen onRefresh={inquiry.refetch}>
      <QueryView query={inquiry}>{(data) => <InquiryDetailView inquiry={data} />}</QueryView>
    </Screen>
  );
}
