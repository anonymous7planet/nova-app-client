/**
 * 아이콘 (Ionicons). 색은 글자색 클래스로 바꾼다. 이름 목록: https://icons.expo.fyi
 *
 * 꾸밈용이라 화면 낭독기가 읽지 않는다. 누르는 아이콘은 감싸는 버튼에 `accessibilityLabel` 을 준다.
 *
 * @example <Icon name="settings-outline" className="text-muted-foreground" />
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { cssInterop } from 'nativewind';
import type { ComponentProps } from 'react';

const StyledIonicons = cssInterop(Ionicons, {
  className: { target: 'style', nativeStyleToProp: { color: true } },
});

export interface IconProps {
  name: ComponentProps<typeof Ionicons>['name'];
  size?: number;
  className?: string;
}

export function Icon({ name, size = 24, className = 'text-foreground' }: IconProps) {
  return (
    <StyledIonicons
      name={name}
      size={size}
      className={className}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
