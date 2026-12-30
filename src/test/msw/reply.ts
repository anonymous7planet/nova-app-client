import { http, HttpResponse } from 'msw';
import type { NovaErrorResponse } from '@/shared/api/types';
import { fail, ok } from './fixtures';
import { API } from './handlers';
import { server } from './server';

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
interface ReceivedRequest {
  url: URL;
  /** JSON 이면 `{ body }` 안의 값, 파일이면 FormData */
  body: unknown;
}

/**
 * 이 테스트에서만 쓰는 성공 응답. 받은 요청을 차례로 모아 돌려준다.
 *
 * @example
 * const sent = reply('post', '/api/member/v1/blocks', null);
 * expect(sent[0]?.body).toEqual({ userUuid: 'uuid' });
 */
export function reply(method: Method, path: string, data: unknown): ReceivedRequest[] {
  const received: ReceivedRequest[] = [];
  server.use(
    http[method](API(path), async ({ request }) => {
      const type = request.headers.get('Content-Type') ?? '';
      let body: unknown;
      if (type.includes('multipart')) body = await request.formData();
      else if (type.includes('json')) {
        const text = await request.text();
        body = text ? (JSON.parse(text) as { body?: unknown }).body : undefined;
      }
      received.push({ url: new URL(request.url), body });
      return HttpResponse.json(ok(data));
    }),
  );
  return received;
}

/** 이 테스트에서만 쓰는 오류 응답 */
export function replyError(
  method: Method,
  path: string,
  status: number,
  error: Partial<NovaErrorResponse> & { code: string },
): void {
  server.use(http[method](API(path), () => HttpResponse.json(fail(error), { status })));
}
