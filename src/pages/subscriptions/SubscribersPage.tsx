import { useState } from 'react';
import { Button, Dropdown, Input, Select, Switch, type MenuProps, type TableProps } from 'antd';
import { EyeOutlined, MoreOutlined, SearchOutlined, StopOutlined, SwapOutlined } from '@ant-design/icons';
import { useGetPlansQuery } from '@/api/plansApi';
import { useGetSubscriptionsQuery } from '@/api/subscriptionsApi';
import type { Subscription, SubscriptionsQuery } from '@/api/types';
import { DataView, MobileCard } from '@/components/DataView';
import { ErrorState } from '@/components/ErrorState';
import { PlanBadge, StatusBadge } from '@/components/StatusBadge';
import { UserCell } from '@/components/UserCell';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { formatDate, formatMoney } from '@/utils/format';
import { CancelSubscriptionModal, ChangePlanModal } from './SubscriptionModals';
import { RenewsCell, SubscriptionDrawer } from './shared';

export default function SubscribersPage() {
  const url = useUrlState();
  const search = useUrlSearch(url);
  const [changing, setChanging] = useState<Subscription | null>(null);
  const [cancelling, setCancelling] = useState<Subscription | null>(null);
  const { data: plans } = useGetPlansQuery();

  // Default view is active subscribers; "any" shows every status.
  const statusParam = url.get('status') ?? 'active';
  const status = statusParam === 'any' ? undefined : (statusParam as SubscriptionsQuery['status']);
  const plan = url.get('plan');
  const includeDemo = url.get('include_demo') === 'true';
  const viewId = url.get('view');
  const sort = url.get('sort') ?? '-createdAt';

  const { data, isLoading, isFetching, isError, error, refetch } = useGetSubscriptionsQuery({
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
    status,
    plan,
    include_demo: includeDemo ? 'true' : undefined,
    sort,
  });

  const openView = (s: Subscription) => url.set({ view: s._id }, { resetPage: false });

  const menu = (s: Subscription): MenuProps => ({
    items: [
      { key: 'view', icon: <EyeOutlined />, label: 'View details' },
      { key: 'change', icon: <SwapOutlined />, label: 'Change plan', disabled: s.status !== 'active' },
      { type: 'divider' },
      {
        key: 'cancel',
        icon: <StopOutlined />,
        label: 'Cancel subscription',
        danger: true,
        disabled: s.status !== 'active',
      },
    ],
    onClick: ({ key, domEvent }) => {
      domEvent.stopPropagation();
      if (key === 'view') openView(s);
      if (key === 'change') setChanging(s);
      if (key === 'cancel') setCancelling(s);
    },
  });

  const actions = (s: Subscription) => (
    <Dropdown menu={menu(s)} trigger={['click']} placement="bottomRight">
      <Button
        type="text"
        icon={<MoreOutlined />}
        aria-label={`Actions for ${s.user?.name ?? 'subscription'}`}
        onClick={(e) => e.stopPropagation()}
      />
    </Dropdown>
  );

  const columns: TableProps<Subscription>['columns'] = [
    { title: 'User', key: 'user', width: 260, render: (_, s) => <UserCell user={s.user} linkToDetails /> },
    { title: 'Plan', key: 'plan', render: (_, s) => <PlanBadge name={s.plan?.name ?? s.name} /> },
    {
      title: 'Price',
      dataIndex: 'price',
      align: 'right',
      render: (v) => <span className="font-semibold">{formatMoney(v)}</span>,
    },
    { title: 'Started', dataIndex: 'startDate', render: (d) => formatDate(d) },
    { title: 'Renews / Ends', key: 'ends', render: (_, s) => <RenewsCell endDate={s.endDate} status={s.status} /> },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
    { title: '', key: 'actions', width: 64, fixed: 'right', render: (_, s) => actions(s) },
  ];

  return (
    <div className="space-y-4">
      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search member, email, plan or Stripe ID"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="lg:max-w-md"
            aria-label="Search subscribers"
          />
          <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
            <Select
              value={statusParam}
              onChange={(v) => url.set({ status: v === 'active' ? undefined : v })}
              style={{ minWidth: 140 }}
              aria-label="Filter by status"
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'expired', label: 'Expired' },
                { value: 'any', label: 'All statuses' },
              ]}
            />
            <Select
              value={plan ?? 'all'}
              onChange={(v) => url.set({ plan: v })}
              style={{ minWidth: 150 }}
              aria-label="Filter by plan"
              options={[
                { value: 'all', label: 'All plans' },
                ...(plans ?? []).map((p) => ({ value: p._id, label: p.name })),
              ]}
            />
            <label className="flex items-center gap-2 text-[13px] text-muted">
              <Switch
                size="small"
                checked={includeDemo}
                onChange={(c) => url.set({ include_demo: c ? 'true' : undefined })}
              />
              Include demo
            </label>
          </div>
        </div>
      </div>

      {isError ? (
        <div className="seluna-card">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <DataView<Subscription>
          columns={columns}
          data={data?.data}
          pagination={data?.pagination}
          page={url.page}
          limit={url.limit}
          onPageChange={(page, limit) => url.set({ page, limit }, { resetPage: false })}
          isLoading={isLoading}
          isFetching={isFetching}
          scrollX={1050}
          onRowClick={openView}
          emptyTitle="No subscribers found"
          emptyDescription={
            search.term || plan
              ? 'Try a different search or clear the filters.'
              : 'Subscriptions will appear here once members upgrade.'
          }
          renderCard={(s) => (
            <MobileCard onClick={() => openView(s)}>
              <div className="flex items-start justify-between gap-2">
                <UserCell user={s.user} />
                {actions(s)}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
                <PlanBadge name={s.plan?.name ?? s.name} />
                <StatusBadge status={s.status} />
                <span className="font-semibold text-text">{formatMoney(s.price)}</span>
                <span className="ml-auto">
                  <RenewsCell endDate={s.endDate} status={s.status} />
                </span>
              </div>
            </MobileCard>
          )}
        />
      )}

      <SubscriptionDrawer id={viewId} onClose={() => url.set({ view: undefined }, { resetPage: false })} />
      <ChangePlanModal sub={changing} onClose={() => setChanging(null)} />
      <CancelSubscriptionModal sub={cancelling} onClose={() => setCancelling(null)} />
    </div>
  );
}
