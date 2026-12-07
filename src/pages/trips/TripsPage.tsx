import { useState } from 'react';
import {
  App,
  Button,
  Dropdown,
  Input,
  Pagination,
  Segmented,
  Select,
  Skeleton,
  type MenuProps,
  type TableProps,
} from 'antd';
import {
  AppstoreOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  GlobalOutlined,
  LockOutlined,
  MoreOutlined,
  SearchOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { useDeleteTripMutation, useGetTripsQuery } from '@/api/tripsApi';
import type { ContentStatus, Trip, TripsQuery } from '@/api/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { CoverImage } from '@/components/CoverImage';
import { DataView, MobileCard } from '@/components/DataView';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { UserFilterChip } from '@/components/FilterChip';
import { StatusBadge } from '@/components/StatusBadge';
import { UserAvatar, UserCell } from '@/components/UserCell';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { getErrorMessage } from '@/utils/errors';
import { fileUrl, formatDate, formatDateRange, formatLocation } from '@/utils/format';
import { TripDrawer } from './TripDrawer';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'deleted', label: 'Deleted' },
];

function Visibility({ isPublic }: { isPublic: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
      {isPublic ? <GlobalOutlined /> : <LockOutlined />}
      {isPublic ? 'Public' : 'Private'}
    </span>
  );
}

export default function TripsPage() {
  const url = useUrlState();
  const search = useUrlSearch(url);
  const isMobile = useIsMobile();
  const { message } = App.useApp();
  const [toDelete, setToDelete] = useState<Trip | null>(null);
  const [deleteTrip, { isLoading: deleting }] = useDeleteTripMutation();

  const status = url.get('status') as ContentStatus | undefined;
  const isPublic = url.get('is_public') as TripsQuery['is_public'];
  const user = url.get('user');
  const viewId = url.get('view');
  const layout = isMobile ? 'grid' : (url.get('layout') ?? 'table');
  const sort = url.get('sort') ?? '-createdAt';

  const { data, isLoading, isFetching, isError, error, refetch } = useGetTripsQuery({
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
    status,
    is_public: isPublic,
    user,
    sort,
  });

  const openView = (t: Trip) => url.set({ view: t._id }, { resetPage: false });
  const closeView = () => url.set({ view: undefined }, { resetPage: false });

  const confirmDelete = async (reason?: string) => {
    if (!toDelete) return;
    try {
      await deleteTrip({ id: toDelete._id, reason }).unwrap();
      message.success(`"${toDelete.name}" was deleted and the owner has been notified`);
      if (viewId === toDelete._id) closeView();
      setToDelete(null);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  const menu = (t: Trip): MenuProps => ({
    items: [
      { key: 'view', icon: <EyeOutlined />, label: 'View' },
      { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true, disabled: t.status === 'deleted' },
    ],
    onClick: ({ key, domEvent }) => {
      domEvent.stopPropagation();
      if (key === 'view') openView(t);
      else setToDelete(t);
    },
  });

  const actions = (t: Trip) => (
    <Dropdown menu={menu(t)} trigger={['click']} placement="bottomRight">
      <Button
        type="text"
        icon={<MoreOutlined />}
        aria-label={`Actions for ${t.name}`}
        onClick={(e) => e.stopPropagation()}
      />
    </Dropdown>
  );

  const columns: TableProps<Trip>['columns'] = [
    {
      title: 'Cover',
      key: 'cover',
      width: 90,
      render: (_, t) => <CoverImage src={t.cover_image} alt={t.name} width={64} height={46} />,
    },
    { title: 'Trip name', dataIndex: 'name', render: (n) => <span className="font-semibold">{n}</span> },
    { title: 'Destination', key: 'dest', render: (_, t) => formatLocation(t.city, t.country) },
    { title: 'Dates', key: 'dates', render: (_, t) => formatDateRange(t.start_date, t.end_date) },
    { title: 'Owner', key: 'owner', width: 240, render: (_, t) => <UserCell user={t.user} linkToDetails /> },
    { title: 'Visibility', dataIndex: 'is_public', render: (v) => <Visibility isPublic={v} /> },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
    { title: 'Created', dataIndex: 'createdAt', render: (d) => formatDate(d) },
    { title: '', key: 'actions', width: 64, fixed: 'right', render: (_, t) => actions(t) },
  ];

  const tripCard = (t: Trip) => (
    <article
      key={t._id}
      className="seluna-card group flex h-full cursor-pointer flex-col overflow-hidden !p-0 transition-colors hover:border-border-strong"
      onClick={() => openView(t)}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && openView(t)}
      aria-label={`Trip ${t.name}`}
    >
      <div className="relative h-40 bg-surface-3">
        {fileUrl(t.cover_image) ? (
          <img src={fileUrl(t.cover_image)} alt={t.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-subtle">
            <EnvironmentOutlined style={{ fontSize: 28 }} />
          </div>
        )}
        <div className="absolute left-3 top-3">
          <StatusBadge status={t.status} />
        </div>
        <div className="absolute right-2 top-2 rounded-full bg-black/40">{actions(t)}</div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="m-0 truncate text-[15px] font-semibold text-text">{t.name}</h3>
        <p className="m-0 mt-1 flex items-center gap-1.5 text-[13px] text-muted">
          <EnvironmentOutlined /> {formatLocation(t.city, t.country)}
        </p>
        <p className="m-0 mt-1 text-[12px] text-muted">{formatDateRange(t.start_date, t.end_date)}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="chip max-w-[70%] !pl-1">
            <UserAvatar src={t.user?.image} name={t.user?.name} size={22} />
            <span className="truncate">{t.user?.name ?? 'Deleted user'}</span>
          </span>
          <Visibility isPublic={t.is_public} />
        </div>
      </div>
    </article>
  );

  const hasFilters = Boolean(search.term || status || isPublic || user);

  return (
    <div className="space-y-4">
      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search trips, places, or owner name/email"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="lg:max-w-md"
            aria-label="Search trips"
          />
          <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
            <Select
              value={status ?? 'all'}
              onChange={(v) => url.set({ status: v })}
              options={STATUS_OPTIONS}
              style={{ minWidth: 140 }}
              aria-label="Filter by status"
            />
            <Select
              value={isPublic ?? 'all'}
              onChange={(v) => url.set({ is_public: v })}
              style={{ minWidth: 140 }}
              aria-label="Filter by visibility"
              options={[
                { value: 'all', label: 'Any visibility' },
                { value: 'true', label: 'Public' },
                { value: 'false', label: 'Private' },
              ]}
            />
            <Select
              value={sort}
              onChange={(v) => url.set({ sort: v === '-createdAt' ? undefined : v })}
              style={{ minWidth: 150 }}
              aria-label="Sort trips"
              options={[
                { value: '-createdAt', label: 'Newest first' },
                { value: 'createdAt', label: 'Oldest first' },
                { value: 'start_date', label: 'Start date ↑' },
                { value: '-start_date', label: 'Start date ↓' },
              ]}
            />
            {!isMobile && (
              <Segmented
                value={layout}
                onChange={(v) => url.set({ layout: v === 'table' ? undefined : v }, { resetPage: false })}
                options={[
                  { value: 'table', icon: <UnorderedListOutlined />, title: 'Table view' },
                  { value: 'grid', icon: <AppstoreOutlined />, title: 'Grid view' },
                ]}
                aria-label="Toggle layout"
              />
            )}
          </div>
        </div>
        {user && (
          <div className="mt-3">
            <UserFilterChip userId={user} label="Owner" onClear={() => url.set({ user: undefined })} />
          </div>
        )}
      </div>

      {isError ? (
        <div className="seluna-card">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : layout === 'table' ? (
        <DataView<Trip>
          columns={columns}
          data={data?.data}
          pagination={data?.pagination}
          page={url.page}
          limit={url.limit}
          onPageChange={(page, limit) => url.set({ page, limit }, { resetPage: false })}
          isLoading={isLoading}
          isFetching={isFetching}
          scrollX={1250}
          onRowClick={openView}
          emptyTitle={hasFilters ? 'No trips match' : 'No trips yet'}
          renderCard={(t) => <MobileCard onClick={() => openView(t)}>{t.name}</MobileCard>}
        />
      ) : (
        <>
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="seluna-card overflow-hidden !p-0">
                  <div className="h-40 animate-pulse bg-surface-2" />
                  <div className="p-4">
                    <Skeleton active paragraph={{ rows: 2 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : !data?.data.length ? (
            <div className="seluna-card">
              <EmptyState
                title={hasFilters ? 'No trips match' : 'No trips yet'}
                description={
                  hasFilters
                    ? 'Try a different search or clear the filters.'
                    : 'Trips created by members will appear here.'
                }
              />
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${isFetching ? 'opacity-60' : ''}`}
            >
              {data.data.map(tripCard)}
            </div>
          )}
          {(data?.pagination.total ?? 0) > 0 && (
            <div className="flex justify-center pt-2">
              <Pagination
                current={url.page}
                pageSize={url.limit}
                total={data?.pagination.total}
                showSizeChanger={!isMobile}
                pageSizeOptions={[12, 24, 48]}
                size={isMobile ? 'small' : 'default'}
                onChange={(page, limit) =>
                  url.set({ page: limit !== url.limit ? 1 : page, limit }, { resetPage: false })
                }
              />
            </div>
          )}
        </>
      )}

      <TripDrawer id={viewId} onClose={closeView} onDelete={setToDelete} />

      <ConfirmModal
        open={!!toDelete}
        title="Delete trip permanently"
        itemName={toDelete ? `${toDelete.name} · by ${toDelete.user?.name ?? 'unknown'}` : undefined}
        description="This permanently removes the trip. It can't be undone. The owner will be notified."
        confirmText="Delete trip"
        withReason
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
