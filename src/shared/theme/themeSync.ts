/**
 * 고른 테마를 NativeWind(`dark` 색)에 맞춘다. 앱 시작 때 한 번 호출한다.
 * "기기 설정 따르기" 일 때 기기 설정이 바뀌는 것은 NativeWind 가 알아서 따라간다.
 */
import { colorScheme } from 'nativewind';
import { Appearance, Platform } from 'react-native';
import { useThemeStore } from './themeStore';

function sync() {
  const { mode } = useThemeStore.getState();
  // 웹 미리보기의 NativeWind 는 'system' 이면 늘 밝은 색을 쓰므로 기기 설정을 직접 읽어 넣는다
  if (Platform.OS === 'web' && mode === 'system') {
    colorScheme.set(Appearance.getColorScheme() === 'dark' ? 'dark' : 'light');
  } else {
    colorScheme.set(mode);
  }
}

/** 시작하고, 멈추는 함수를 돌려준다 (테스트에서 정리할 때 쓴다) */
export function startThemeSync(): () => void {
  sync();
  // 웹 미리보기에서는 NativeWind 가 CSS 를 읽은 뒤 테마를 한 번 덮어쓰므로, 그다음에 다시 맞춘다
  if (Platform.OS === 'web') setTimeout(sync, 0);
  return useThemeStore.subscribe(sync);
}
