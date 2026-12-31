import { screen, userEvent } from '@testing-library/react-native';
import { FormProvider, useForm } from 'react-hook-form';
import { renderWithProviders } from '@/test/render';
import { AddressFields } from './AddressFields';

function TestForm({ city, district }: { city: string; district: string }) {
  const form = useForm({ defaultValues: { city, district } });
  return (
    <FormProvider {...form}>
      <AddressFields />
    </FormProvider>
  );
}

const valueOf = (label: string) => screen.getByLabelText(label).props.accessibilityValue.text;

describe('AddressFields', () => {
  it('서버에서 받은 구/군 목록에서 고른다', async () => {
    await renderWithProviders(<TestForm city="서울" district="" />);
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: '구/군' }));
    await user.press(await screen.findByRole('radio', { name: '마포구' }));
    expect(valueOf('구/군')).toBe('마포구');
  });

  it('저장해 둔 값이 목록에 없으면 다시 골라 달라고 한다', async () => {
    await renderWithProviders(<TestForm city="서울" district="마포" />);
    expect(await screen.findByText('구/군을 다시 골라 주세요')).toBeOnTheScreen();
  });
});
