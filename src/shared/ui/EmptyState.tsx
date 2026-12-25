/**
 * 빈 목록 안내 (아이콘 + 문구 + 버튼)
 *
 * @example <FlatList ListEmptyComponent={<EmptyState message="아직 쓴 글이 없습니다." />} ... />
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Icon, type IconProps } from './Icon';

export interface EmptyStateProps {
  /** 안내 문구 (없으면 "표시할 내용이 없습니다.") */
  message?: string;
  icon?: IconProps['name'];
  /** 아래 버튼 */
  action?: ReactNode;
}

export function EmptyState({ message, icon = 'file-tray-outline', action }: EmptyStateProps) {
  const { t } = useTranslation();
  return (
    <View className="items-center gap-3 px-4 py-8">
      <Icon name={icon} size={40} className="text-muted-foreground" />
      <Text className="text-center text-sm text-foreground">{message ?? t('state.empty')}</Text>
      {action}
    </View>
  );
}
