/** 고객센터 내 문의 목록 (`/inquiries`) */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { InquiryList } from '@/features/support';
import { Button } from '@/shared/ui/Button';
import { ListScreen } from '@/shared/ui/ListScreen';

export default function InquiriesPage() {
  const { t } = useTranslation('support');
  const router = useRouter();
  return (
    <ListScreen
      footer={<Button onPress={() => router.push('/inquiries/new')}>{t('inquiry.write')}</Button>}
    >
      <InquiryList />
    </ListScreen>
  );
}
