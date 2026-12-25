import { http } from 'msw';
import { server } from './msw/server';

/**
 * 응답을 붙잡아 두고, 놓아주는 함수를 돌려준다. "받기 전" 화면을 검사할 때 쓴다.
 * 그냥 두면 응답이 빨리 온 날에는 받기 전 상태를 볼 수 없어 테스트가 가끔 실패한다.
 *
 * @example
 * const release = holdResponse('/api/system/v1/codes/enums/:name');
 * // 받기 전 상태 검사
 * release();
 */
export function holdResponse(path: string): () => void {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  server.use(
    http.get(`*${path}`, async () => {
      await gate; // 아무것도 돌려주지 않으면 기본 핸들러가 이어서 응답한다
    }),
  );
  return release;
}
