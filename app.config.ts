/**
 * 앱 설정 (앱 이름·버전·아이콘·권한). Android·iOS 프로젝트는 이 파일로 자동 생성된다.
 */
import type { ExpoConfig } from 'expo/config';

const BRAND_COLOR = '#6d5bd0';

const config: ExpoConfig = {
  name: 'Anonymous Planet',
  slug: 'nova-app-client',
  version: '0.1.0',
  orientation: 'portrait',
  scheme: 'novaapp',
  userInterfaceStyle: 'automatic',
  icon: './assets/images/icon.png',
  android: {
    package: 'com.nova.anonymousplanet.app',
    // 백업을 켜면 새 휴대폰에 기기 ID가 복사되어, 서버가 휴대폰 두 대를 한 대로 본다
    allowBackup: false,
    adaptiveIcon: {
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundColor: BRAND_COLOR,
    },
  },
  ios: {
    bundleIdentifier: 'com.nova.anonymousplanet.app',
    supportsTablet: false,
  },
  web: { bundler: 'metro', output: 'single' },
  plugins: [
    'expo-router',
    'expo-localization',
    'expo-secure-store',
    'expo-sqlite',
    // 갤러리에서 고르기만 하므로 카메라·마이크 권한은 넣지 않는다
    ['expo-image-picker', { cameraPermission: false, microphonePermission: false }],
    [
      'expo-splash-screen',
      { backgroundColor: BRAND_COLOR, image: './assets/images/splash-icon.png', imageWidth: 160 },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default config;
