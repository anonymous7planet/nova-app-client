import { toDateInput } from './dateInput';

describe('toDateInput', () => {
  it.each([
    ['', ''],
    ['199', '199'],
    ['19950', '1995-0'],
    ['19950321', '1995-03-21'],
    ['1995-03-21', '1995-03-21'],
    ['1995-', '1995'],
    ['1995.03.21 ', '1995-03-21'],
    ['1995032199', '1995-03-21'],
  ])('%j → %j', (text, expected) => {
    expect(toDateInput(text)).toBe(expected);
  });
});
