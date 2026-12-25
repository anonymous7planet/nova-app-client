/** 차단한 회원 화면 (`/blocks`) */
import { useTranslation } from 'react-i18next';
import { BlockList, useBlocks } from '@/features/member';
import { Notice } from '@/shared/ui/Notice';
import { QueryView } from '@/shared/ui/QueryView';
import { Screen } from '@/shared/ui/Screen';

export default function BlocksPage() {
  const { t } = useTranslation('member');
  const blocks = useBlocks();
  return (
    <Screen onRefresh={blocks.refetch}>
      <Notice items={[t('block.notice')]} />
      <QueryView query={blocks}>{(members) => <BlockList members={members} />}</QueryView>
    </Screen>
  );
}
