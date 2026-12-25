/** 공지사항 화면 (`/notices`, 로그인하지 않아도 볼 수 있다) */
import { NoticeList } from '@/features/support';
import { ListScreen } from '@/shared/ui/ListScreen';

export default function NoticesPage() {
  return (
    <ListScreen>
      <NoticeList />
    </ListScreen>
  );
}
