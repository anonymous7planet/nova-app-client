import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

/** 제목이 있는 입력칸 묶음 */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-4">
      <Text accessibilityRole="header" className="text-lg font-bold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}
