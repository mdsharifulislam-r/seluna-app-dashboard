import { useState } from 'react';
import { App, Button, Dropdown, Input, Select, type MenuProps, type TableProps } from 'antd';
import { DeleteOutlined, EyeOutlined, MoreOutlined, SearchOutlined } from '@ant-design/icons';
import { useDeleteEventMutation, useGetEventsQuery } from '@/api/eventsApi';
import type { ContentStatus, EventItem, EventsQuery } from '@/api/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { CoverImage } from '@/components/CoverImage';
import { DataView, MobileCard } from '@/components/DataView';
import { ErrorState } from '@/components/ErrorState';
import { UserFilterChip } from '@/components/FilterChip';
import { StatusBadge } from '@/components/StatusBadge';
import { UserCell } from '@/components/UserCell';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { getErrorMessage } from '@/utils/errors';
import { formatLocation } from '@/utils/format';
import { EventDrawer, JoinedProgress, formatEventTime } from './EventDrawer';

function PaidTag({ paid }: { paid?: boolean }) {
  return (
    <span
      className="status-pill"
      style={
        paid
          ? { color: 'var(--primary-light)', background: 'rgba(201,162,126,.15)' }
          : { color: 'var(--info)', background: 'rgba(143,179,217,.15)' }
      }
    >
      {paid ? 'Paid' : 'Free'}
    </span>
  );
}

export default function EventsPage() {
  const url = useUrlState();
  const search = useUrlSearch(url);
  const { message } = App.useApp();
  const [toDelete, setToDelete] = useState<EventItem | null>(null);
  const [deleteEvent, { isLoading: deleting }] = useDeleteEventMutation();
  const [categoryInput, setCategoryInput] = useState(url.get('category') ?? '');

  const status = url.get('status') as ContentStatus | undefined;
  const isPaid = url.get('is_paid') as EventsQuery['is_paid'];
  const category = url.get('category');
  const author = url.get('author');
  const viewId = url.get('view');
  const sort = url.get('sort') ?? '-createdAt';

  const { data, isLoading, isFetching, isError, error, refetch } = useGetEventsQuery({
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
    status,
    is_paid: isPaid,
    category,
    author,
    sort,
  });

  const openView = (e: EventItem) => url.set({ view: e._id }, { resetPage: false });
  const closeView = () => url.set({ view: undefined }, { resetPage: false });

  const confirmDelete = async (reason?: string) => {
    if (!toDelete) return;
    try {
      await deleteEvent({ id: toDelete._id, reason }).unwrap();
      message.success(`"${toDelete.title}" was deleted. The host and members have been notified.`);
      setToDelete(null);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  const menu = (e: EventItem): MenuProps => ({
    items: [
      { key: 'view', icon: <EyeOutlined />, label: 'View' },
      { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true, disabled: e.status === 'deleted' },
    ],
    onClick: ({ key, domEvent }) => {
      domEvent.stopPropagation();
      if (key === 'view') openView(e);
      else setToDelete(e);
    },
  });

  const actions = (e: EventItem) => (
    <Dropdown menu={menu(e)} trigger={['click']} placement="bottomRight">
      <Button
        type="text"
        icon={<MoreOutlined />}
        aria-label={`Actions for ${e.title}`}
        onClick={(ev) => ev.stopPropagation()}
      />
    </Dropdown>
  );

  const columns: TableProps<EventItem>['columns'] = [
    {
      title: 'Cover',
      key: 'cover',
      width: 90,
      render: (_, e) => <CoverImage src={e.cover_image} alt={e.title} width={64} height={46} />,
    },
    { title: 'Title', dataIndex: 'title', render: (t) => <span className="font-semibold">{t}</span> },
    {
      title: 'Category',
      dataIndex: 'category',
      render: (c) => (c ? <span className="chip capitalize">{c}</span> : '—'),
    },
    {
      title: 'Date & time',
      key: 'when',
      render: (_, e) => {
        const { date, time } = formatEventTime(e);
        return (
          <div className="leading-tight">
            <span className="block">{date}</span>
            {time && <span className="text-[12px] text-muted">{time}</span>}
          </div>
        );
      },
    },
    { title: 'Location', key: 'loc', render: (_, e) => formatLocation(e.city, e.country) },
    {
      title: 'Joined',
      key: 'joined',
      render: (_, e) => <JoinedProgress joined={e.total_joined} max={e.max_joiners} />,
    },
    { title: 'Price', dataIndex: 'is_paid', render: (p) => <PaidTag paid={p} /> },
    { title: 'Host', key: 'host', width: 240, render: (_, e) => <UserCell user={e.author} linkToDetails /> },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
    { title: '', key: 'actions', width: 64, fixed: 'right', render: (_, e) => actions(e) },
  ];

  const hasFilters = Boolean(search.term || status || isPaid || category || author);

  return (
    <div className="space-y-4">
      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search events or host name/email"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="lg:max-w-sm"
            aria-label="Search events"
          />
          <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
            <Input
              allowClear
              placeholder="Category"
              value={categoryInput}
              onChange={(e) => {
                setCategoryInput(e.target.value);
                if (!e.target.value) url.set({ category: undefined });
              }}
              onPressEnter={() => url.set({ category: categoryInput.trim() })}
              onBlur={() => categoryInput.trim() !== (category ?? '') && url.set({ category: categoryInput.trim() })}
              style={{ width: 150, height: 40 }}
              aria-label="Filter by exact category"
            />
            <Select
              value={status ?? 'all'}
              onChange={(v) => url.set({ status: v })}
              style={{ minWidth: 140 }}
              aria-label="Filter by status"
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'active', label: 'Active' },
                { value: 'completed', label: 'Completed' },
                { value: 'deleted', label: 'Deleted' },
              ]}
            />
            <Select
              value={isPaid ?? 'all'}
              onChange={(v) => url.set({ is_paid: v })}
              style={{ minWidth: 120 }}
              aria-label="Filter by price"
              options={[
                { value: 'all', label: 'Paid & free' },
                { value: 'true', label: 'Paid' },
                { value: 'false', label: 'Free' },
              ]}
            />
            <Select
              value={sort}
              onChange={(v) => url.set({ sort: v === '-createdAt' ? undefined : v })}
              style={{ minWidth: 150 }}
              aria-label="Sort events"
              options={[
                { value: '-createdAt', label: 'Newest first' },
                { value: 'createdAt', label: 'Oldest first' },
                { value: 'date', label: 'Event date ↑' },
                { value: '-date', label: 'Event date ↓' },
              ]}
            />
          </div>
        </div>
        {author && (
          <div className="mt-3">
            <UserFilterChip userId={author} label="Host" onClear={() => url.set({ author: undefined })} />
          </div>
        )}
      </div>

      {isError ? (
        <div className="seluna-card">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <DataView<EventItem>
          columns={columns}
          data={data?.data}
          pagination={data?.pagination}
          page={url.page}
          limit={url.limit}
          onPageChange={(page, limit) => url.set({ page, limit }, { resetPage: false })}
          isLoading={isLoading}
          isFetching={isFetching}
          scrollX={1400}
          onRowClick={openView}
          emptyTitle={hasFilters ? 'No events match' : 'No events yet'}
          renderCard={(e) => {
            const { date, time } = formatEventTime(e);
            return (
              <MobileCard onClick={() => openView(e)}>
                <div className="flex gap-3">
                  <CoverImage src={e.cover_image} alt={e.title} width={72} height={72} preview={false} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="m-0 truncate font-semibold text-text">{e.title}</p>
                      {actions(e)}
                    </div>
                    <p className="m-0 text-[12px] text-muted">
                      {date}
                      {time && ` · ${time}`}
                    </p>
                    <p className="m-0 text-[12px] text-muted">{formatLocation(e.city, e.country)}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadge status={e.status} />
                  <PaidTag paid={e.is_paid} />
                  <span className="ml-auto text-[12px] text-muted">
                    {e.total_joined ?? 0}/{e.max_joiners ?? '∞'} joined
                  </span>
                </div>
              </MobileCard>
            );
          }}
        />
      )}

      <EventDrawer id={viewId} onClose={closeView} onDelete={setToDelete} />

      <ConfirmModal
        open={!!toDelete}
        title="Delete event"
        itemName={toDelete ? `${toDelete.title} · hosted by ${toDelete.author?.name ?? 'unknown'}` : undefined}
        description="The event will be marked as deleted and hidden from the app. The host and all joined members will be notified."
        confirmText="Delete event"
        withReason
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
