/**
 * 아래로 내리면 다음 페이지를 이어 받는 목록 (공지사항, 내 문의)
 *
 * @example
 * <PagedList query={useNotices()} keyOf={(n) => n.noticeId} renderRow={(n) => <Row notice={n} />} empty={…} />
 */
import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { FlatList } from 'react-native';
import type { NovaPagingResponse } from '@/shared/api/types';
import { uniqBy } from '@/shared/utils/array';
import { QueryView } from './QueryView';
import { Spinner } from './Spinner';

export interface PagedListProps<T> {
  query: UseInfiniteQueryResult<InfiniteData<NovaPagingResponse<T>>>;
  keyOf: (item: T) => number;
  renderRow: (item: T) => ReactElement;
  empty: ReactElement;
}

export function PagedList<T>({ query, keyOf, renderRow, empty }: PagedListProps<T>) {
  return (
    <QueryView query={query} inset>
      {({ pages }) => (
        <FlatList
          // 받는 사이에 새 글이 올라오면 같은 글이 두 페이지에 나올 수 있다
          data={uniqBy(
            pages.flatMap((page) => page.content),
            keyOf,
          )}
          keyExtractor={(item) => String(keyOf(item))}
          renderItem={({ item }) => renderRow(item)}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetching) void query.fetchNextPage();
          }}
          onRefresh={() => void query.refetch()}
          refreshing={query.isRefetching}
          ListEmptyComponent={empty}
          ListFooterComponent={query.isFetchingNextPage ? <Spinner /> : undefined}
          className="bg-background"
          contentContainerClassName="w-full max-w-lg self-center"
        />
      )}
    </QueryView>
  );
}
