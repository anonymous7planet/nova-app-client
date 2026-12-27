/** 친구 목록. 누르면 프로필, 말풍선은 대화, 길게 누르면 친구 삭제 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import type { MemberMode } from '@/shared/api/codes';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Icon } from '@/shared/ui/Icon';
import { ListItem } from '@/shared/ui/ListItem';
import { useRelationActions } from '../hooks/useRelationActions';
import type { Friend, MemberCard } from '../model/types';
import { MemberRow } from './MemberRow';

export interface FriendListProps {
  mode: MemberMode;
  friends: readonly Friend[];
  /** 없으면 프로필을 열 수 없다 (친구찾기) */
  onOpenMember?: (userUuid: string) => void;
  onChat: (userUuid: string) => void;
}

export function FriendList({ mode, friends, onOpenMember, onChat }: FriendListProps) {
  const { t } = useTranslation('member');
  const format = useFormatter();
  const actions = useRelationActions();
  const [selected, setSelected] = useState<MemberCard | null>(null);

  if (friends.length === 0) {
    return (
      <EmptyState
        icon="people-outline"
        message={t(mode === 'FRIEND' ? 'friend.emptyFriend' : 'friend.empty')}
      />
    );
  }
  const remove = ({ userUuid, nickname }: MemberCard) => {
    setSelected(null);
    void actions.remove(userUuid, nickname, mode);
  };
  return (
    <>
      {friends.map(({ member, friendsSince }) => (
        <MemberRow
          key={member.userUuid}
          member={member}
          description={t('friend.since', { date: format.date(friendsSince) })}
          isAgeHidden={mode === 'FRIEND'}
          onPress={onOpenMember && (() => onOpenMember(member.userUuid))}
          longPress={{ label: t('friend.remove'), onPress: () => setSelected(member) }}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('friend.chatWith', { nickname: member.nickname })}
              onPress={() => onChat(member.userUuid)}
              className="h-12 w-12 items-center justify-center active:opacity-60"
            >
              <Icon name="chatbubble-outline" className="text-primary" />
            </Pressable>
          }
        />
      ))}
      {selected && (
        <BottomSheet title={selected.nickname} isOpen onClose={() => setSelected(null)}>
          <View className="px-5 pb-2">
            <ListItem
              icon="person-remove-outline"
              label={t('friend.remove')}
              onPress={() => remove(selected)}
            />
          </View>
        </BottomSheet>
      )}
    </>
  );
}
