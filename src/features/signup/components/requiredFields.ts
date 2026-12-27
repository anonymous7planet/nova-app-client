import { createContext, useContext } from 'react';

/** 꼭 채워야 하는 칸 이름. 켜 둔 서비스에 따라 달라지는 칸만 여기서 확인한다 */
export const RequiredFieldsContext = createContext<ReadonlySet<string>>(new Set());

export function useIsRequired(name: string): boolean {
  return useContext(RequiredFieldsContext).has(name);
}
