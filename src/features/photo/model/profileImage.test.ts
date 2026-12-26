import { minProfileImages, moveItem, validateProfileImages } from './profileImage';

const photos = (count: number, change: object = {}) =>
  Array.from({ length: count }, (_, index) => ({
    uri: `file:///${index}.jpg`,
    name: `${index}.jpg`,
    type: 'image/jpeg',
    size: 1000,
    ...change,
  }));

describe('프로필 사진 규칙', () => {
  it.each([
    [false, 0, 'count'],
    [false, 1, null],
    [true, 2, 'count'],
    [true, 3, null],
    [true, 5, null],
    [false, 6, 'count'],
  ])('소개팅/맞선 %s, %i장 → %s', (isDatingEnabled, count, expected) => {
    expect(validateProfileImages(photos(count), minProfileImages(isDatingEnabled))).toBe(expected);
  });

  it('형식과 크기를 검사한다', () => {
    expect(validateProfileImages(photos(3, { type: 'image/heic' }), 1)).toBe('type');
    expect(validateProfileImages(photos(3, { size: 10 * 1024 * 1024 + 1 }), 1)).toBe('size');
  });

  it('한 칸 옮기고, 끝에서는 그대로 둔다', () => {
    expect(moveItem(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
  });
});
