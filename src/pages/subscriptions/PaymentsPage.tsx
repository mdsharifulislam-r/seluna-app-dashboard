import { App, Button, Input, Select, Switch, type TableProps } from 'antd';
import {
  CalendarOutlined,
  DollarOutlined,
  DownloadOutlined,
  SearchOutlined,
  TransactionOutlined,
} from '@ant-design/icons';
import { useGetOverviewQuery } from '@/api/dashboardApi';
import { useGetPlansQuery } from '@/api/plansApi';
import { useGetSubscriptionsQuery } from '@/api/subscriptionsApi';
import type { Subscription, SubscriptionsQuery } from '@/api/types';
import { DataView, MobileCard } from '@/components/DataView';
import { ErrorState } from '@/components/ErrorState';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { UserCell } from '@/components/UserCell';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { downloadCsv } from '@/utils/csv';
import { dayjs, formatDate, formatMoney, formatNumber } from '@/utils/format';
import { SubscriptionDrawer, TxCell } from './shared';

export default function PaymentsPage() {
  const url = useUrlState();
  const search = useUrlSearch(url);
  const { message } = App.useApp();
  const overview = useGetOverviewQuery();
  const { data: plans } = useGetPlansQuery();

  const status = url.get('status') as SubscriptionsQuery['status'];
  const plan = url.get('plan');
  const includeDemo = url.get('include_demo') === 'true';
  const viewId = url.get('view');

  const { data, isLoading, isFetching, isError, error, refetch } = useGetSubscriptionsQuery({
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
    status,
    plan,
    include_demo: includeDemo ? 'true' : undefined,
    sort: '-createdAt',
  });

  const exportCsv = () => {
    const rows = data?.data ?? [];
    if (!rows.length) {
      message.info('Nothing to export on this page');
      return;
    }
    downloadCsv(
      `seluna-payments-page${url.page}-${dayjs().format('YYYY-MM-DD')}.csv`,
      [
        'Transaction ID',
        'Stripe subscription',
        'User',
        'Email',
        'Plan',
        'Amount (USD)',
        'Date',
        'Start',
        'End',
        'Status',
      ],
      rows.map((s) => [
        s.txId,
        s.subscriptionId,
        s.user?.name,
        s.user?.email,
        s.plan?.name ?? s.name,
        Number(s.price ?? 0).toFixed(2),
        dayjs(s.createdAt).format('YYYY-MM-DD HH:mm'),
        s.startDate ? dayjs(s.startDate).format('YYYY-MM-DD') : '',
        s.endDate ? dayjs(s.endDate).format('YYYY-MM-DD') : '',
        s.status,
      ]),
    );
    message.success(`Exported ${rows.length} payments`);
  };

  const openView = (s: Subscription) => url.set({ view: s._id }, { resetPage: false });

  const columns: TableProps<Subscription>['columns'] = [
    { title: 'Transaction', dataIndex: 'txId', render: (tx) => <TxCell txId={tx} /> },
    { title: 'User', key: 'user', width: 250, render: (_, s) => <UserCell user={s.user} linkToDetails /> },
    { title: 'Plan', key: 'plan', render: (_, s) => s.plan?.name ?? s.name },
    {
      title: 'Amount',
      dataIndex: 'price',
      align: 'right',
      render: (v) => <span className="font-semibold">{formatMoney(v)}</span>,
    },
    { title: 'Date', dataIndex: 'createdAt', render: (d) => formatDate(d) },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
  ];

  const rev = overview.data?.revenue;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total revenue"
          icon={<DollarOutlined />}
          loading={overview.isLoading}
          value={formatMoney(rev?.total)}
        />
        <StatCard
          label="This month"
          icon={<CalendarOutlined />}
          loading={overview.isLoading}
          value={formatMoney(rev?.this_month)}
          growth={rev?.growth_percent}
        />
        <StatCard
          label="Payments"
          icon={<TransactionOutlined />}
          loading={overview.isLoading}
          value={formatNumber(rev?.total_payments)}
        />
      </div>

      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search member, email, plan or Stripe ID"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="lg:max-w-md"
            aria-label="Search payments"
          />
          <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
            <Select
              value={status ?? 'all'}
              onChange={(v) => url.set({ status: v })}
              style={{ minWidth: 140 }}
              aria-label="Filter by status"
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'expired', label: 'Expired' },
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
            <Button icon={<DownloadOutlined />} onClick={exportCsv} disabled={!data?.data.length}>
              Export CSV
            </Button>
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
          scrollX={1000}
          onRowClick={openView}
          emptyTitle="No payments found"
          renderCard={(s) => (
            <MobileCard onClick={() => openView(s)}>
              <div className="flex items-start justify-between gap-2">
                <UserCell user={s.user} />
                <span className="text-[16px] font-bold text-text">{formatMoney(s.price)}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <StatusBadge status={s.status} />
                <span>{s.plan?.name ?? s.name}</span>
                <span className="ml-auto">{formatDate(s.createdAt)}</span>
              </div>
            </MobileCard>
          )}
        />
      )}

      <SubscriptionDrawer id={viewId} onClose={() => url.set({ view: undefined }, { resetPage: false })} />
    </div>
  );
}
