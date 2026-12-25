/** "오늘 하루 보지 않기" 를 누른 팝업. 기기에 저장하고 날짜가 바뀌면 다시 보인다 */
import { localStore } from '@/shared/storage';
import { formatDate } from '@/shared/utils/date';

const KEY = 'display.hidden';

interface HiddenPopups {
  date: string;
  ids: number[];
}

export const hiddenPopups = {
  /** 오늘 숨긴 팝업 번호 */
  today(): number[] {
    const saved = localStore.get<HiddenPopups>(KEY);
    return saved?.date === formatDate(new Date()) ? saved.ids : [];
  },
  hide(displayId: number): void {
    const ids = [...new Set([...hiddenPopups.today(), displayId])];
    localStore.set(KEY, { date: formatDate(new Date()), ids } satisfies HiddenPopups);
  },
};
