import { createContext, useContext } from 'react';

/** 꼭 채워야 하는 칸 이름. 없으면(회원가입) 모든 필수 칸을 채워야 한다 */
export const RequiredFieldsContext = createContext<ReadonlySet<string> | null>(null);

export function useIsRequired(name: string): boolean {
  const fields = useContext(RequiredFieldsContext);
  return fields === null || fields.has(name);
}
