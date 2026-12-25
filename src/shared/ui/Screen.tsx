/**
 * 화면 공통 틀: 스크롤 + 키보드가 입력칸을 가리지 않게 밀어 올리기 + 노치·홈 버튼 자리 비우기
 *
 * 긴 목록 화면에는 쓰지 않는다. 목록은 보이는 줄만 그리는 `FlatList` 를 바로 쓴다.
 *
 * @example
 * <Screen><Card>...</Card></Screen>
 * <Screen hasHeader={false} centered>...</Screen>  // 상단 바가 없는 화면 (로그인)
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/shared/utils/cn';

export interface ScreenProps {
  /** 상단 바가 있는 화면인지. 있으면 노치 자리는 상단 바가 비운다 */
  hasHeader?: boolean;
  /** 내용을 세로 가운데에 둔다 */
  centered?: boolean;
  children: ReactNode;
}

export function Screen({ hasHeader = true, centered = false, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      className="flex-1 bg-background"
      style={{ paddingTop: hasHeader ? 0 : insets.top, paddingBottom: insets.bottom }}
    >
      <ScrollView
        // 키보드가 열린 채로 버튼을 눌러도 한 번에 눌리게 한다
        keyboardShouldPersistTaps="handled"
        contentContainerClassName={cn(
          'w-full max-w-lg grow gap-4 self-center p-4',
          centered && 'justify-center',
        )}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
