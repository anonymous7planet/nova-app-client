/**
 * 카드 상자. 화면 안의 묶음(폼, 정보 목록, 설정 묶음)을 감싼다.
 *
 * @example
 * <Card title={t('me.profile')}>
 *   <Text>...</Text>
 * </Card>
 */
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { cn } from '@/shared/utils/cn';

export interface CardProps {
  title?: string;
  className?: string;
  children: ReactNode;
}

export function Card({ title, className, children }: CardProps) {
  return (
    <View className={cn('rounded-xl border border-border bg-card p-5', className)}>
      {title && (
        <Text
          accessibilityRole="header"
          className="mb-3 text-sm font-semibold text-muted-foreground"
        >
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}
