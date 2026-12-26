const preset = require('jest-expo/android/jest-preset');

/** 최신 문법(ESM)으로만 배포되어 Jest 가 읽으려면 변환해야 하는 라이브러리 (MSW 와 그 의존성) */
const ESM_PACKAGES = 'msw|cookie|rettime|until-async|@msw/.*|@mswjs/.*|@open-draft/.*';

/** @type {import('jest').Config} */
module.exports = {
  // `preset: 'jest-expo/android'` 로 적으면 Expo 설정보다 먼저 실행할 파일을 넣을 수 없어 펼쳐서 쓴다
  ...preset,
  // 캐시가 없는 첫 실행(CI)은 코드 변환까지 하느라 기본값 5초를 넘을 수 있다
  testTimeout: 20_000,
  setupFiles: ['./src/test/keepNodeFetch.js', ...preset.setupFiles, './src/test/setupEnv.ts'],
  setupFilesAfterEnv: ['./src/test/setup.ts'],
  transform: { ...preset.transform, '\\.mjs$': 'babel-jest' },
  transformIgnorePatterns: preset.transformIgnorePatterns.map((pattern) =>
    pattern.replace('(?!', `(?!(${ESM_PACKAGES})/|`),
  ),
  moduleNameMapper: {
    // 먼저 적은 규칙이 이긴다. 프리셋의 `@/` 보다 앞에 둔다
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    ...preset.moduleNameMapper,
    // 테스트에서는 스타일을 읽지 않는다
    '\\.css$': '<rootDir>/src/test/emptyModule.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
