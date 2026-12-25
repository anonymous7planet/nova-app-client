/** 앱 코드를 읽기 전에 정해야 하는 테스트 환경 (jest.config.js 의 setupFiles) */
process.env.EXPO_PUBLIC_API_BASE_URL = 'http://localhost';
process.env.EXPO_PUBLIC_NOVA_SECRET = 'test-nova-secret';

// 이유: `keepNodeFetch.js`
const { nodeFetch } = globalThis as unknown as { nodeFetch: typeof fetch };
Object.defineProperty(globalThis, 'fetch', {
  value: nodeFetch,
  configurable: true,
  writable: true,
});
