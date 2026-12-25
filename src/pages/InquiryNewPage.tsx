/** 문의하기 화면 (`/inquiries/new`) */
import { useRouter } from 'expo-router';
import { InquiryForm } from '@/features/support';
import { Screen } from '@/shared/ui/Screen';

export default function InquiryNewPage() {
  const router = useRouter();
  return (
    <Screen>
      <InquiryForm onSent={() => router.dismissTo('/inquiries')} />
    </Screen>
  );
}
