import { useEnumCodes } from '@/shared/hooks/useEnumCodes';

/** 서버 코드 값을 이름으로 바꿔 쉼표로 잇는다. `<Text>` 안에서 쓴다 */
export function CodeNames({ enumName, codes }: { enumName: string; codes: readonly string[] }) {
  const { labelOf } = useEnumCodes(enumName);
  return <>{codes.map(labelOf).join(', ')}</>;
}
