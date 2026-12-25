/**
 * 지금 테마의 색 값. `className` 을 받지 않는 곳(상단 바, 입력칸 안내 글자색 등)에서만 쓴다.
 * 그 밖에는 `bg-card`, `text-foreground` 같은 클래스를 쓴다.
 *
 * @example
 * const colors = useThemeColors();
 * <Stack screenOptions={{ headerStyle: { backgroundColor: colors.card } }} />
 */
import { useColorScheme } from 'nativewind';
import colors from './colors.json';

export type ThemeColors = typeof colors.light;

export function useThemeColors(): ThemeColors {
  const { colorScheme } = useColorScheme();
  return colors[colorScheme === 'dark' ? 'dark' : 'light'];
}
