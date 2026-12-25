import type { Friend, FriendRequest } from './types';

/** 이 회원과 나의 관계. 프로필 화면의 버튼이 이 값으로 바뀐다 */
export type Relation =
  | { type: 'none' }
  | { type: 'friend' }
  /** 내가 보내고 답을 기다린다 */
  | { type: 'sent'; requestId: number }
  /** 상대가 보내고 내 답을 기다린다 */
  | { type: 'received'; requestId: number }
  /** 이미 한 번 요청해서 다시 보낼 수 없다 */
  | { type: 'ended' };

export function findRelation(
  userUuid: string,
  friends: readonly Friend[],
  received: readonly FriendRequest[],
  sent: readonly FriendRequest[],
): Relation {
  const isTarget = ({ member }: { member: { userUuid: string } }) => member.userUuid === userUuid;
  if (friends.some(isTarget)) return { type: 'friend' };
  const incoming = received.find(isTarget);
  if (incoming) return { type: 'received', requestId: incoming.requestId };
  const outgoing = sent.find(isTarget);
  if (!outgoing) return { type: 'none' };
  return outgoing.status === 'PENDING'
    ? { type: 'sent', requestId: outgoing.requestId }
    : { type: 'ended' };
}
