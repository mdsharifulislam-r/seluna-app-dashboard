import type { ReactNode } from 'react';
import { Pagination, Skeleton, Table, type TableProps } from 'antd';
import type { Pagination as PaginationMeta } from '@/api/types';
import { useIsMobile } from '@/hooks/useIsMobile';
import { EmptyState } from './EmptyState';

interface Props<T> {
  rowKey?: keyof T & string;
  columns: TableProps<T>['columns'];
  data?: T[];
  pagination?: PaginationMeta;
  page: number;
  limit: number;
  onPageChange: (page: number, limit: number) => void;
  /** First load (no data yet). */
  isLoading: boolean;
  /** Any fetch, including refetches. */
  isFetching: boolean;
  renderCard: (item: T) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: ReactNode;
  scrollX?: number;
  onRowClick?: (item: T) => void;
  pageSizeOptions?: number[];
}

/**
 * Server-paginated antd Table on desktop, stacked card list on mobile.
 */
export function DataView<T extends object>({
  rowKey = '_id' as keyof T & string,
  columns,
  data,
  pagination,
  page,
  limit,
  onPageChange,
  isLoading,
  isFetching,
  renderCard,
  emptyTitle = 'Nothing found',
  emptyDescription = 'Try a different search or clear the filters.',
  scrollX = 1000,
  onRowClick,
  pageSizeOptions = [10, 20, 50],
}: Props<T>) {
  const isMobile = useIsMobile();
  const total = pagination?.total ?? 0;
  const empty = <EmptyState title={emptyTitle} description={emptyDescription} compact />;

  if (isMobile) {
    return (
      <div aria-busy={isFetching}>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="seluna-card">
                <Skeleton avatar active paragraph={{ rows: 2 }} />
              </div>
            ))}
          </div>
        ) : !data?.length ? (
          <div className="seluna-card">{empty}</div>
        ) : (
          <div className={`space-y-3 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
            {data.map((item) => (
              <div key={String(item[rowKey])}>{renderCard(item)}</div>
            ))}
          </div>
        )}
        {total > limit && (
          <div className="mt-4 flex justify-center">
            <Pagination
              current={page}
              pageSize={limit}
              total={total}
              size="small"
              showSizeChanger={false}
              onChange={(p, l) => onPageChange(p, l)}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="seluna-card seluna-table-card overflow-hidden !p-0">
      <Table<T>
        rowKey={rowKey}
        columns={columns}
        dataSource={data ?? []}
        loading={isFetching && !isLoading ? { spinning: true } : false}
        scroll={{ x: scrollX }}
        locale={{
          emptyText: isLoading ? <Skeleton active paragraph={{ rows: 6 }} title={false} /> : empty,
        }}
        onRow={
          onRowClick ? (record) => ({ onClick: () => onRowClick(record), className: 'cursor-pointer' }) : undefined
        }
        pagination={{
          current: page,
          pageSize: limit,
          total,
          showSizeChanger: true,
          pageSizeOptions,
          showTotal: (t, [a, b]) => `${a}–${b} of ${t}`,
          onChange: (p, l) => onPageChange(l !== limit ? 1 : p, l),
          hideOnSinglePage: false,
        }}
      />
    </div>
  );
}

/** A simple card wrapper used by DataView's mobile renderers. */
export function MobileCard({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <div
      className={`seluna-card !p-4 ${onClick ? 'cursor-pointer hover:border-border-strong' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
    >
      {children}
    </div>
  );
}
