import { screen, waitFor } from '@testing-library/react-native';
import { getCurrentLanguage } from '@/shared/i18n';
import { renderWithProviders } from '@/test/render';
import { LanguageSelect } from './LanguageSelect';

it('국기 아래에 언어 이름을 보여 주고, 고르면 언어가 바뀐다', async () => {
  const { user } = await renderWithProviders(<LanguageSelect />);
  expect(screen.getAllByRole('radio')).toHaveLength(4);
  expect(screen.getByRole('radio', { name: '한국어' })).toBeChecked();
  for (const name of ['한국어', 'English', '日本語', '简体中文']) {
    expect(screen.getByText(name)).toBeOnTheScreen();
  }

  await user.press(screen.getByRole('radio', { name: 'English' }));
  await waitFor(() => expect(screen.getByRole('radio', { name: 'English' })).toBeChecked());
  expect(getCurrentLanguage()).toBe('en');
});
