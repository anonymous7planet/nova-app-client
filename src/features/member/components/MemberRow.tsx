/** 회원 한 줄: 동그란 사진, 이름, 설명, 오른쪽 내용. 친구·요청·채팅방·알림 목록이 함께 쓴다 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { AuthImage } from '@/shared/ui/AuthImage';
import type { MemberCard } from '../model/types';

export interface MemberRowProps {
  member: MemberCard;
  /** 이름 아래 한 줄 (없으면 지역) */
  description?: string;
  /** 없으면 누를 수 없다 */
  onPress?: () => void;
  /** 길게 누르면 하는 동작. 화면 낭독기는 이 이름으로 알려 준다 */
  longPress?: { label: string; onPress: () => void };
  /** 친구찾기에서는 나이를 보여 주지 않는다 */
  isAgeHidden?: boolean;
  right?: ReactNode;
}

export function MemberRow({
  member,
  description,
  onPress,
  longPress,
  isAgeHidden = false,
  right,
}: MemberRowProps) {
  const { t } = useTranslation('member');
  return (
    <View className="min-h-20 flex-row items-center gap-3">
      <Pressable
        accessibilityRole={onPress || longPress ? 'button' : undefined}
        disabled={!onPress && !longPress}
        accessibilityActions={longPress && [{ name: 'longpress', label: longPress.label }]}
        onAccessibilityAction={longPress?.onPress}
        onLongPress={longPress?.onPress}
        accessibilityLabel={[member.nickname, description].filter(Boolean).join(', ')}
        onPress={onPress}
        className="flex-1 flex-row items-center gap-3 py-2 active:opacity-60"
      >
        <AuthImage
          url={member.mainImage?.url}
          label={t('card.photo', { nickname: member.nickname })}
          className="h-14 w-14 rounded-full"
        />
        <View className="flex-1 gap-0.5">
          <Text numberOfLines={1} className="text-base font-semibold text-foreground">
            {member.nickname}
            {!isAgeHidden && (
              <Text className="text-sm font-normal text-muted-foreground"> {member.age}</Text>
            )}
          </Text>
          <Text numberOfLines={1} className="text-sm text-muted-foreground">
            {description ?? member.city}
          </Text>
        </View>
      </Pressable>
      {right}
    </View>
  );
}
