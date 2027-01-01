import { screen } from '@testing-library/react-native';
import { renderWithProviders } from '@/test/render';
import { SanctionList } from './SanctionList';

describe('SanctionList', () => {
  it('제재가 없어도 이용 제한 규칙을 보여 준다', async () => {
    await renderWithProviders(<SanctionList currentPoints={0} sanctions={[]} />);
    expect(screen.getByText('받은 제재가 없습니다.')).toBeOnTheScreen();
    expect(screen.getByText('이용 제한 규칙')).toBeOnTheScreen();
  });
});
