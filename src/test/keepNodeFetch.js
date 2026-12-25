/**
 * Node 의 fetch 를 따로 보관한다 (jest.config.js 의 setupFiles 중 맨 먼저 실행)
 *
 * 바로 뒤에 실행되는 Expo 설정이 fetch 를 기기용으로 바꾸는데, 테스트에는 기기가 없어 응답이 오지 않는다.
 * `setupEnv.ts` 가 여기 보관한 fetch 로 되돌려야 MSW 가 요청을 가로챌 수 있다.
 */
globalThis.nodeFetch = globalThis.fetch;
