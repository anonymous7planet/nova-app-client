/**
 * 앱 전체를 그리는 테스트 도우미
 *
 * expo-router 의 `renderRouter` 는 가짜 시계를 켜는데, 그러면 가짜 서버(MSW) 응답이 오지 않는다.
 * 그래서 같은 재료로 진짜 시계에서 그린다.
 */
import { render, screen } from '@testing-library/react-native';
import { ExpoRoot } from 'expo-router/build/ExpoRoot.js';
import { getRouteInfoFromState } from 'expo-router/build/global-state/getRouteInfoFromState.js';
import { navigationRef } from 'expo-router/build/global-state/navigationRef.js';
import { getMockContext } from 'expo-router/build/testing-library/mock-config.js';
import 'expo-router/testing-library';

export async function renderApp(initialUrl: string) {
  process.env.EXPO_ROUTER_IMPORT_MODE = 'sync';
  await render(<ExpoRoot context={getMockContext('./src/app')} location={initialUrl} />);
  // `expect(screen).toHavePathname(...)` 이 쓰는 함수
  Object.assign(screen, {
    getPathname: () => getRouteInfoFromState(navigationRef.getRootState()).pathname,
  });
}
