/** 긴 목록 화면 틀: 목록이 남은 자리를 채우고, 아래에 버튼을 둘 수 있다 */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface ListScreenProps {
  children: ReactNode;
  footer?: ReactNode;
}

export function ListScreen({ children, footer }: ListScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
      <View className="flex-1">{children}</View>
      {footer && (
        <View className="w-full max-w-lg self-center border-t border-border p-4">{footer}</View>
      )}
    </View>
  );
}
