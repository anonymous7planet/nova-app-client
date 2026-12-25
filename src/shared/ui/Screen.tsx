/**
 * 화면 공통 틀: 스크롤 + 키보드가 입력칸을 가리지 않게 밀어 올리기 + 노치·홈 버튼 자리 비우기
 *
 * 긴 목록 화면에는 쓰지 않는다. 목록은 보이는 줄만 그리는 `FlatList` 를 바로 쓴다.
 *
 * @example <Screen onRefresh={query.refetch} footer={<Button>저장</Button>}>…</Screen>
 */
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '@/shared/theme';
import { cn } from '@/shared/utils/cn';

export interface ScreenProps {
  /** 상단 바가 있는 화면인지. 있으면 노치 자리는 상단 바가 비운다 */
  hasHeader?: boolean;
  /** 하단 탭이 있는 화면인지. 있으면 아래 여백은 탭이 비운다 */
  hasTabBar?: boolean;
  /** 내용을 세로 가운데에 둔다 */
  centered?: boolean;
  /** 아래로 당기면 부른다 */
  onRefresh?: () => unknown;
  /** 스크롤해도 아래에 남아 있는 부분 (저장 버튼 등) */
  footer?: ReactNode;
  children: ReactNode;
}

export function Screen({
  hasHeader = true,
  hasTabBar = false,
  centered = false,
  onRefresh,
  footer,
  children,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh?.();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      className="flex-1 bg-background"
      style={{
        paddingTop: hasHeader ? 0 : insets.top,
        paddingBottom: hasTabBar ? 0 : insets.bottom,
      }}
    >
      <ScrollView
        // 키보드가 열린 채로 버튼을 눌러도 한 번에 눌리게 한다
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh && (
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void refresh()}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          )
        }
        contentContainerClassName={cn(
          'w-full max-w-lg grow gap-4 self-center p-4',
          centered && 'justify-center',
        )}
      >
        {children}
      </ScrollView>
      {footer && (
        <View className="w-full max-w-lg flex-row gap-2 self-center border-t border-border bg-background p-4">
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
