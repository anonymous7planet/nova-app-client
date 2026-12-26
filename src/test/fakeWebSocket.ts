/** 테스트용 웹소켓. 스스로 연결되지 않으며, 테스트가 서버 역할을 한다 */
export class FakeWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static instances: FakeWebSocket[] = [];

  static get last(): FakeWebSocket {
    const last = FakeWebSocket.instances.at(-1);
    if (!last) throw new Error('웹소켓 연결이 없습니다.');
    return last;
  }

  readyState = FakeWebSocket.CONNECTING;
  private readonly listeners: Record<string, ((event: object) => void)[]> = {};
  readonly close = jest.fn(() => {
    this.readyState = FakeWebSocket.CLOSED;
  });

  constructor(
    readonly url: string,
    _protocols: unknown,
    readonly options: { headers: Record<string, string> },
  ) {
    FakeWebSocket.instances.push(this);
  }

  addEventListener(type: string, listener: (event: object) => void) {
    (this.listeners[type] ??= []).push(listener);
  }
  private dispatch(type: string, event: object) {
    this.listeners[type]?.forEach((listener) => listener(event));
  }

  serverOpens() {
    this.readyState = FakeWebSocket.OPEN;
    this.dispatch('open', {});
  }
  serverSends(data: unknown) {
    this.dispatch('message', { data: typeof data === 'string' ? data : JSON.stringify(data) });
  }
  serverCloses(code: number, reason = '') {
    this.readyState = FakeWebSocket.CLOSED;
    this.dispatch('close', { code, reason });
  }
}
