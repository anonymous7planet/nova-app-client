import { act, renderHook } from '@testing-library/react-native';
import { useDebounce } from './useDebounce';
import { useFormatter } from './useFormatter';
import { useToggle } from './useToggle';
import { changeLanguage } from '@/shared/i18n';

describe('공통 훅', () => {
  afterEach(() => jest.useRealTimers());

  it('useDebounce: 시간이 지나야 값이 바뀐다', async () => {
    jest.useFakeTimers();
    const { result, rerender } = await renderHook(({ v }: { v: string }) => useDebounce(v, 300), {
      initialProps: { v: 'a' },
    });
    await rerender({ v: 'ab' });
    expect(result.current).toBe('a');
    await act(() => jest.advanceTimersByTime(300));
    expect(result.current).toBe('ab');
  });

  it('useToggle', async () => {
    const { result } = await renderHook(() => useToggle());
    await act(() => result.current[1].toggle());
    expect(result.current[0]).toBe(true);
    await act(() => result.current[1].off());
    expect(result.current[0]).toBe(false);
  });

  it('useFormatter: 현재 언어로 표시한다', async () => {
    const { result } = await renderHook(() => useFormatter());
    expect(result.current.locale).toBe('ko-KR');
    await act(() => changeLanguage('en'));
    expect(result.current.locale).toBe('en-US');
    expect(result.current.currency(9.9, 'USD')).toBe('$9.90');
  });
});
