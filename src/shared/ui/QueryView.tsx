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
}

export function QueryView<T>({ query, children }: QueryViewProps<T>) {
  if (query.data !== undefined) return children(query.data);
  if (query.error) {
    return (
      <ErrorState
        message={isNovaApiError(query.error) ? query.error.message : undefined}
        onRetry={() => void query.refetch()}
      />
    );
  }
  return (
    <View className="items-center py-12">
      <Spinner size="large" />
    </View>
  );
}
