import { createEventBus } from './eventBus';

describe('eventBus', () => {
  it('구독·발행·구독 해제', () => {
    const bus = createEventBus<{ ping: number }>();
    const handler = jest.fn();
    const off = bus.on('ping', handler);
    bus.emit('ping', 1);
    off();
    bus.emit('ping', 2);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(1);
  });
});
