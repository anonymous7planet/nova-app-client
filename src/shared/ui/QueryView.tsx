/**
 * 조회 결과를 상태에 맞게 보여 준다: 불러오는 중 → 실패(다시 시도) → 내용
 *
 * @example <QueryView query={friends}>{(list) => <FriendList friends={list} />}</QueryView>
 */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { ErrorState } from './ErrorState';
import { Spinner } from './Spinner';

interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  refetch: () => unknown;
}

export interface QueryViewProps<T> {
  query: QueryLike<T>;
  children: (data: T) => ReactNode;
  /** 화면 가장자리까지 쓰는 목록에서 켠다. 실패 안내에 다른 화면과 같은 여백을 준다 */
  inset?: boolean;
}

export function QueryView<T>({ query, children, inset }: QueryViewProps<T>) {
  if (query.data !== undefined) return children(query.data);
  if (query.error) {
    return (
      <View className={inset ? 'w-full max-w-lg self-center p-4' : undefined}>
        <ErrorState
          message={isNovaApiError(query.error) ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
        />
      </View>
    );
  }
  return (
    <View className="items-center py-12">
      <Spinner size="large" />
    </View>
  );
}
