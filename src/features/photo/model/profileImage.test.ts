import { moveItem, validateProfileImages } from './profileImage';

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
    [0, 'count'],
    [2, 'count'],
    [3, null],
    [5, null],
    [6, 'count'],
  ])('%i장 → %s', (count, expected) => {
    expect(validateProfileImages(photos(count))).toBe(expected);
  });

  it('형식과 크기를 검사한다', () => {
    expect(validateProfileImages(photos(3, { type: 'image/heic' }))).toBe('type');
    expect(validateProfileImages(photos(3, { size: 10 * 1024 * 1024 + 1 }))).toBe('size');
  });

  it('한 칸 옮기고, 끝에서는 그대로 둔다', () => {
    expect(moveItem(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
  });
});
