import { screen, userEvent } from '@testing-library/react-native';
import { renderWithProviders } from '@/test/render';
import { QueryView } from './QueryView';

it('여백을 주는 실패 안내에서도 "다시 시도"가 동작한다', async () => {
  const refetch = jest.fn();
  await renderWithProviders(
    <QueryView inset query={{ data: undefined, error: new Error('x'), refetch }}>
      {() => null}
    </QueryView>,
  );

  await userEvent.setup().press(screen.getByRole('button', { name: '다시 시도' }));
  expect(refetch).toHaveBeenCalled();
});
