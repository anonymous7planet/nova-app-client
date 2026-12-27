import { JIWOO } from '@/test/msw/samples';
import { findRelation } from './relation';
import type { Friend, FriendRequest, FriendRequestStatus } from './types';

const request = (requestId: number, status: FriendRequestStatus): FriendRequest => ({
  requestId,
  mode: 'DATING',
  member: JIWOO,
  status,
  requestedAt: '2026-12-24 10:00:00',
  expiresAt: '2026-12-31 10:00:00',
});
const find = (
  friends: readonly Friend[],
  received: readonly FriendRequest[],
  sent: readonly FriendRequest[],
  wasFriend = false,
) => findRelation(JIWOO.userUuid, friends, received, sent, wasFriend);

describe('findRelation', () => {
  it('아무 기록이 없으면 none', () => {
    expect(find([], [], [])).toEqual({ type: 'none' });
  });

  it('친구면 예전 요청 기록보다 먼저다', () => {
    const friend = { mode: 'DATING' as const, member: JIWOO, friendsSince: '2026-12-24 10:00:00' };
    expect(find([friend], [], [request(1, 'ACCEPTED')])).toEqual({ type: 'friend' });
  });

  it('받은 요청이 있으면 답할 수 있다', () => {
    expect(find([], [request(2, 'PENDING')], [])).toEqual({ type: 'received', requestId: 2 });
  });

  it('보낸 요청은 기다리는 중이면 취소할 수 있고, 끝났으면 다시 보낼 수 없다', () => {
    expect(find([], [], [request(3, 'PENDING')])).toEqual({ type: 'sent', requestId: 3 });
    expect(find([], [], [request(3, 'ENDED')])).toEqual({ type: 'ended' });
  });

  it('친구였다가 삭제했으면 예전 요청이 끝났어도 다시 보낼 수 있다', () => {
    expect(find([], [], [request(3, 'ENDED')], true)).toEqual({ type: 'none' });
    expect(find([], [], [request(3, 'PENDING')], true)).toEqual({ type: 'sent', requestId: 3 });
  });
});
