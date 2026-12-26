/**
 * 친구·채팅 화면이 보여 줄 모드를 정한다.
 *
 * 모드를 꺼도 친구와 대화는 남는다. 끈 모드에 남은 것이 있으면 볼 수 있게 전환을 함께 보여 준다.
 */
import { useEnabledModes } from '@/features/account';
import { useChatRooms } from '@/features/chat';
import { useFriendRequests, useFriends } from '@/features/member';
import type { MemberMode } from '@/shared/api/codes';
import { useSelectedMode } from '../model/selectedMode';

export interface ModeView {
  mode: MemberMode;
  otherMode: MemberMode;
  /** 모드 전환을 보여 줄지 */
  isSwitchable: boolean;
}

const otherOf = (mode: MemberMode): MemberMode => (mode === 'FRIEND' ? 'DATING' : 'FRIEND');

/** 켜 둔 모드를 아직 모르면 undefined */
export function useModeView(): ModeView | undefined {
  const enabledModes = useEnabledModes();
  const selected = useSelectedMode((s) => s.mode);
  const onlyMode = enabledModes?.length === 1 ? enabledModes[0] : undefined;

  const offMode = otherOf(onlyMode ?? 'DATING');
  const hasOffMode = onlyMode !== undefined;
  const leftovers = [
    useFriends(offMode, hasOffMode),
    useFriendRequests(offMode, 'RECEIVED', hasOffMode),
    useChatRooms(offMode, { enabled: hasOffMode }),
  ];
  const hasLeftover = leftovers.some(({ data }) => !!data?.length);

  if (!enabledModes) return undefined;
  const isSwitchable = !hasOffMode || hasLeftover;
  // 알림을 눌러 끈 모드로 왔으면, 남은 것이 있는지 확인하는 동안에도 그 모드를 보여 준다
  const canSelect = isSwitchable || leftovers.some(({ isPending }) => isPending);
  const mode = (canSelect ? selected : null) ?? onlyMode ?? 'DATING';
  return { mode, otherMode: otherOf(mode), isSwitchable };
}
