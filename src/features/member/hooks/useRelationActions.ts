/** 친구 요청·취소·삭제·차단처럼 되돌리기 어려운 동작을 확인 창과 함께 묶는다 */
import { useTranslation } from 'react-i18next';
import type { MemberMode } from '@/shared/api/codes';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { toast } from '@/shared/ui/toast/toastStore';
import { REQUEST_ERROR } from '../api/memberApi';
import {
  useAcceptRequest,
  useBlockMember,
  useCancelRequest,
  useRejectRequest,
  useRemoveFriend,
  useRequestFriend,
} from './useMembers';

export function useRelationActions() {
  const { t } = useTranslation('member');
  const request = useRequestFriend();
  const accept = useAcceptRequest();
  const reject = useRejectRequest();
  const cancel = useCancelRequest();
  const remove = useRemoveFriend();
  const block = useBlockMember();

  const confirm = (key: string, nickname: string) =>
    dialog.confirm({
      title: t(`${key}.title`, { nickname }),
      message: t(`${key}.message`),
      confirmText: t(`${key}.confirm`),
    });

  return {
    isPending: [request, accept, reject, cancel, remove, block].some((m) => m.isPending),
    /** 방금 보낸 요청을 서버가 더 받을 수 없다고 했는지 */
    isRequestRefused:
      isNovaApiError(request.error) && request.error.code === REQUEST_ERROR.ALREADY_SENT,
    request: (userUuid: string, mode: MemberMode) =>
      request.mutate(
        { userUuid, mode },
        {
          onSuccess: ({ status }) =>
            toast.success(t(status === 'ACCEPTED' ? 'friend.nowFriends' : 'friend.requested')),
        },
      ),
    accept: (requestId: number) =>
      accept.mutate(requestId, { onSuccess: () => toast.success(t('friend.nowFriends')) }),
    reject: async (requestId: number, nickname: string) => {
      if (await confirm('friend.rejectConfirm', nickname)) reject.mutate(requestId);
    },
    cancel: async (requestId: number, nickname: string) => {
      if (await confirm('friend.cancelConfirm', nickname)) cancel.mutate(requestId);
    },
    remove: async (userUuid: string, nickname: string, mode: MemberMode) => {
      if (await confirm('friend.removeConfirm', nickname)) remove.mutate({ userUuid, mode });
    },
    /** 차단했으면 `onBlocked` 를 부른다 (더 볼 수 없는 화면을 닫을 때 쓴다) */
    block: async (userUuid: string, nickname: string, onBlocked?: () => void) => {
      if (!(await confirm('block.confirm', nickname))) return;
      try {
        await block.mutateAsync(userUuid);
      } catch {
        return; // 오류 문구는 공통 처리기가 보여 준다
      }
      toast.success(t('block.done', { nickname }));
      onBlocked?.();
    },
  };
}
