import type { Friend, FriendRequest } from './types';

/** 이 회원과 나의 관계. 프로필 화면의 버튼이 이 값으로 바뀐다 */
export type Relation =
  | { type: 'none' }
  | { type: 'friend' }
  /** 내가 보내고 답을 기다린다 */
  | { type: 'sent'; requestId: number }
  /** 상대가 보내고 내 답을 기다린다 */
  | { type: 'received'; requestId: number }
  /** 이미 요청해서 다시 보낼 수 없다 */
  | { type: 'ended' };

/**
 * @param wasFriend 친구였다가 삭제한 사이인지. 서로 한 번 더 요청할 수 있다.
 * 그 요청을 이미 썼는지는 응답으로 구분할 수 없어, 보내 보고 서버 판단을 따른다.
 */
export function findRelation(
  userUuid: string,
  friends: readonly Friend[],
  received: readonly FriendRequest[],
  sent: readonly FriendRequest[],
  wasFriend: boolean,
): Relation {
  const isTarget = ({ member }: { member: { userUuid: string } }) => member.userUuid === userUuid;
  if (friends.some(isTarget)) return { type: 'friend' };
  const incoming = received.find(isTarget);
  if (incoming) return { type: 'received', requestId: incoming.requestId };
  const outgoing = sent.find(isTarget);
  if (outgoing?.status === 'PENDING') return { type: 'sent', requestId: outgoing.requestId };
  return outgoing && !wasFriend ? { type: 'ended' } : { type: 'none' };
}
