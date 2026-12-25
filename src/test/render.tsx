/**
 * 컴포넌트 테스트용 render 도우미. 실제 앱처럼 Provider(안내 창 포함)로 감싸서 그린다.
 *
 * @example
 * const { user } = await renderWithProviders(<LoginForm />);
 * await user.type(screen.getByLabelText('이메일'), 'a@b.com');
 */
import { render, userEvent } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AppProviders } from '@/providers/AppProviders';

export async function renderWithProviders(ui: ReactElement) {
  const user = userEvent.setup();
  await render(ui, { wrapper: AppProviders });
  return { user };
}
