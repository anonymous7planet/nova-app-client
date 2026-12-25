/**
 * 숫자만 눌러도 날짜 모양이 되게 `-` 를 넣는다.
 *
 * @example toDateInput('19950321') // '1995-03-21'
 */
export function toDateInput(text: string): string {
  const digits = text.replaceAll(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)].filter(Boolean).join('-');
}
