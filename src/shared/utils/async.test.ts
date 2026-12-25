import { debounce, retry, sleep, throttle } from './async';

describe('async 유틸', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('sleep', async () => {
    const done = jest.fn();
    void sleep(100).then(done);
    await jest.advanceTimersByTimeAsync(99);
    expect(done).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    expect(done).toHaveBeenCalled();
  });

  it('debounce: 마지막 호출만 실행', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);
    debounced('a');
    debounced('b');
    jest.advanceTimersByTime(300);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
  });

  it('debounce.cancel: 실행하지 않는다', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);
    debounced();
    debounced.cancel();
    jest.advanceTimersByTime(300);
    expect(fn).not.toHaveBeenCalled();
  });

  it('throttle: 정해진 간격에 최대 한 번', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 200);
    throttled(1);
    throttled(2);
    throttled(3);
    expect(fn).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith(3);
  });

  it('retry: 성공할 때까지 다시 시도', async () => {
    const fn = jest.fn().mockRejectedValueOnce(new Error('1')).mockResolvedValueOnce('ok');
    const promise = retry(fn, { attempts: 3, delay: 100 });
    await jest.advanceTimersByTimeAsync(100);
    await expect(promise).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('retry: shouldRetry 가 false 면 바로 실패', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('fatal'));
    await expect(retry(fn, { shouldRetry: () => false })).rejects.toThrow('fatal');
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
