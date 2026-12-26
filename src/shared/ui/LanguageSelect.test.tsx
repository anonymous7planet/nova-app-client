import { screen, waitFor } from '@testing-library/react-native';
import { getCurrentLanguage } from '@/shared/i18n';
import { renderWithProviders } from '@/test/render';
import { LanguageSelect } from './LanguageSelect';

it('글자 없이 국기만 보여 주고, 화면 낭독기 이름으로 고르면 언어가 바뀐다', async () => {
  const { user } = await renderWithProviders(<LanguageSelect />);
  expect(screen.getAllByRole('radio')).toHaveLength(4);
  expect(screen.getByRole('radio', { name: '한국어' })).toBeChecked();
  expect(screen.queryByText('한국어')).toBeNull();

  await user.press(screen.getByRole('radio', { name: 'English' }));
  await waitFor(() => expect(screen.getByRole('radio', { name: 'English' })).toBeChecked());
  expect(getCurrentLanguage()).toBe('en');
});
