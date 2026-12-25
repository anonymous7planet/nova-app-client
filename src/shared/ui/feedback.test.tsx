import { act, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { renderWithProviders } from '@/test/render';
import { dialog } from './dialog/dialogStore';
import { toast, TOAST_DURATION_MS } from './toast/toastStore';

describe('확인창', () => {
  it.each([
    ['확인', true],
    ['취소', false],
  ])('%s 을 누르면 %s 를 돌려주고 닫힌다', async (button, expected) => {
    const { user } = await renderWithProviders(<Text>화면</Text>);
    const result = dialog.confirm({ message: '삭제할까요?' });
    expect(await screen.findByText('삭제할까요?')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: button }));
    await expect(result).resolves.toBe(expected);
    expect(screen.queryByText('삭제할까요?')).not.toBeOnTheScreen();
  });
});

describe('토스트', () => {
  afterEach(() => jest.useRealTimers());

  it('누르면 사라진다', async () => {
    const { user } = await renderWithProviders(<Text>화면</Text>);
    await act(() => toast.success('저장했습니다.'));
    await user.press(screen.getByText('저장했습니다.'));
    await waitFor(() => expect(screen.queryByText('저장했습니다.')).not.toBeOnTheScreen());
  });

  it('같은 id 는 하나만 보이고, 시간이 지나면 사라진다', async () => {
    jest.useFakeTimers();
    await renderWithProviders(<Text>화면</Text>);
    await act(() => {
      toast.error('첫 번째', { id: 'same' });
      toast.error('두 번째', { id: 'same' });
    });
    expect(screen.queryByText('첫 번째')).not.toBeOnTheScreen();
    expect(screen.getByText('두 번째')).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(TOAST_DURATION_MS));
    expect(screen.queryByText('두 번째')).not.toBeOnTheScreen();
  });
});
