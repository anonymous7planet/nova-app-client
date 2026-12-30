import { screen } from '@testing-library/react-native';
import { startThemeSync, useThemeStore } from '@/shared/theme';
import { renderWithProviders } from '@/test/render';
import { colorScheme } from 'nativewind';
import { ThemeSettings } from './ThemeSettings';

describe('ThemeSettings', () => {
  it('고른 테마를 저장하고 화면에 적용한다', async () => {
    useThemeStore.setState({ mode: 'system' });
    const stop = startThemeSync();
    const { user } = await renderWithProviders(<ThemeSettings />);
    expect(screen.getByRole('radio', { name: '기기 설정 따르기' })).toBeChecked();

    await user.press(screen.getByRole('radio', { name: '어둡게' }));
    expect(screen.getByRole('radio', { name: '어둡게' })).toBeChecked();
    expect(useThemeStore.getState().mode).toBe('dark');
    expect(colorScheme.get()).toBe('dark');
    stop();
  });

  it('아이콘 아래에 이름을 보여 준다', async () => {
    await renderWithProviders(<ThemeSettings />);
    for (const name of ['밝게', '어둡게', '기기 설정 따르기']) {
      expect(screen.getByText(name)).toBeOnTheScreen();
    }
  });
});
