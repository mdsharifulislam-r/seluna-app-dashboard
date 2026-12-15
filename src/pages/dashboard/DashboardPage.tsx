import { useState } from 'react';
import { Select, Skeleton, Table } from 'antd';
import {
  CalendarOutlined,
  CompassOutlined,
  CrownOutlined,
  DollarOutlined,
  GiftOutlined,
  SafetyOutlined,
  StopOutlined,
  TeamOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useGetOverviewQuery, useGetStatisticsQuery } from '@/api/dashboardApi';
import { useGetUsersQuery } from '@/api/usersApi';
import type { Subscription, User } from '@/api/types';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { UserCell } from '@/components/UserCell';
import { useIsMobile } from '@/hooks/useIsMobile';
import { formatDate, formatLocation, formatMoney, formatNumber } from '@/utils/format';
import { ChartCard, PlanDonut, RevenueChart, TripsEventsChart, UserGrowthChart } from './charts';

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);

function ChartSkeleton({ height = 280 }: { height?: number }) {
  return <div className="animate-pulse rounded-[14px] bg-surface-2" style={{ height }} aria-label="Loading chart" />;
}

export default function DashboardPage() {
  const [year, setYear] = useState(CURRENT_YEAR);
  const overview = useGetOverviewQuery();
  const stats = useGetStatisticsQuery(year);
  // members waiting for a manual identity decision
  const reviews = useGetUsersQuery({ page: 1, limit: 1, verification_status: 'manual_review_requested' });
  const pendingReviews = reviews.data?.pagination.total ?? 0;
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const o = overview.data;
  const loading = overview.isLoading;

  if (overview.isError && !o) {
    return (
      <div className="seluna-card">
        <ErrorState error={overview.error} onRetry={overview.refetch} />
      </div>
    );
  }

  const yearSelect = (
    <Select
      value={year}
      onChange={setYear}
      options={YEARS.map((y) => ({ value: y, label: String(y) }))}
      style={{ width: 100 }}
      aria-label="Select year"
    />
  );

  const statsBody = (render: () => React.ReactNode, height?: number) =>
    stats.isLoading ? (
      <ChartSkeleton height={height} />
    ) : stats.isError ? (
      <ErrorState error={stats.error} onRetry={stats.refetch} />
    ) : (
      <div className={stats.isFetching ? 'opacity-60 transition-opacity' : ''}>{render()}</div>
    );

  return (
    <div className="space-y-5">
      {pendingReviews > 0 && (
        <Link
          to="/verifications"
          className="flex items-center gap-3 rounded-[14px] border px-4 py-3 text-[14px]"
          style={{
            borderColor: 'color-mix(in srgb, var(--info) 40%, transparent)',
            background: 'color-mix(in srgb, var(--info) 10%, transparent)',
            color: 'var(--text)',
          }}
        >
          <SafetyOutlined style={{ color: 'var(--info)', fontSize: 18 }} />
          <span className="flex-1">
            <strong>{pendingReviews}</strong> member{pendingReviews === 1 ? '' : 's'} waiting for an identity review
          </span>
          <span className="font-semibold" style={{ color: 'var(--primary)' }}>
            Review now →
          </span>
        </Link>
      )}
      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          icon={<TeamOutlined />}
          loading={loading}
          value={formatNumber(o?.users.total)}
          growth={o?.users.growth_percent}
          hint={<span>{formatNumber(o?.users.new_this_month)} new this month</span>}
        />
        <StatCard
          label="Total revenue"
          icon={<DollarOutlined />}
          loading={loading}
          value={formatMoney(o?.revenue.total)}
          growth={o?.revenue.growth_percent}
          hint={<span>{formatMoney(o?.revenue.this_month)} this month</span>}
        />
        <StatCard
          label="Active subscribers"
          icon={<CrownOutlined />}
          loading={loading}
          value={formatNumber(o?.subscriptions.active)}
          hint={<span>{formatNumber(o?.revenue.total_payments)} payments all-time</span>}
        />
        <StatCard
          label="Active trips"
          icon={<CompassOutlined />}
          loading={loading}
          value={formatNumber(o?.trips.active)}
          hint={<span>{formatNumber(o?.trips.total)} trips total</span>}
        />
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          size="sm"
          label="Upcoming events"
          icon={<CalendarOutlined />}
          loading={loading}
          value={formatNumber(o?.events.upcoming)}
        />
        <StatCard
          size="sm"
          label="Suspended users"
          icon={<StopOutlined />}
          loading={loading}
          value={formatNumber(o?.users.suspended)}
        />
        <StatCard
          size="sm"
          label="Active deals"
          icon={<GiftOutlined />}
          loading={loading}
          value={formatNumber(o?.deals.active)}
        />
        <StatCard
          size="sm"
          label="Active plans"
          icon={<WalletOutlined />}
          loading={loading}
          value={formatNumber(o?.plans.active)}
        />
      </div>

      {/* Revenue */}
      <ChartCard title="Revenue" subtitle={`Monthly revenue and new subscriptions in ${year}`} extra={yearSelect}>
        {statsBody(
          () => (
            <RevenueChart data={stats.data!.revenue} />
          ),
          360,
        )}
      </ChartCard>

      {/* Growth + plan mix */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard title="User growth" subtitle={`New users per month in ${year}`}>
            {statsBody(() => (
              <UserGrowthChart data={stats.data!.users} />
            ))}
          </ChartCard>
        </div>
        <ChartCard title="Plan distribution" subtitle="Subscribers and revenue by plan">
          {statsBody(() => (
            <PlanDonut data={stats.data!.plan_distribution} />
          ))}
        </ChartCard>
      </div>

      <ChartCard title="Trips vs Events" subtitle={`Created per month in ${year}`}>
        {statsBody(() => (
          <TripsEventsChart trips={stats.data!.trips} events={stats.data!.events} />
        ))}
      </ChartCard>

      {/* Recent tables */}
      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
        <section className="seluna-card" aria-label="Recent users">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="section-title !text-[16px]">Recent users</h3>
            <Link to="/users" className="text-[13px] font-semibold">
              View all
            </Link>
          </div>
          {isMobile ? (
            <MobileUsers users={o?.recent_users} loading={loading} />
          ) : (
            <Table<User>
              rowKey="_id"
              size="middle"
              loading={loading}
              pagination={false}
              dataSource={o?.recent_users ?? []}
              scroll={{ x: 680 }}
              onRow={(u) => ({ onClick: () => navigate(`/users/${u._id}`), className: 'cursor-pointer' })}
              locale={{ emptyText: <EmptyState compact title="No users yet" /> }}
              columns={[
                { title: 'User', key: 'user', render: (_, u) => <UserCell user={u} /> },
                { title: 'Location', key: 'loc', render: (_, u) => formatLocation(u.city, u.country) },
                {
                  title: 'Status',
                  key: 'status',
                  render: (_, u) => <StatusBadge status={u.is_suspended ? 'suspended' : u.status} />,
                },
                { title: 'Joined', dataIndex: 'createdAt', render: (d) => formatDate(d) },
              ]}
            />
          )}
        </section>

        <section className="seluna-card" aria-label="Recent payments">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="section-title !text-[16px]">Recent payments</h3>
            <Link to="/payments" className="text-[13px] font-semibold">
              View all
            </Link>
          </div>
          {isMobile ? (
            <MobilePayments payments={o?.recent_payments} loading={loading} />
          ) : (
            <Table<Subscription>
              rowKey="_id"
              size="middle"
              loading={loading}
              pagination={false}
              dataSource={o?.recent_payments ?? []}
              scroll={{ x: 680 }}
              onRow={(p) => ({ onClick: () => navigate(`/payments?view=${p._id}`), className: 'cursor-pointer' })}
              locale={{ emptyText: <EmptyState compact title="No payments yet" /> }}
              columns={[
                { title: 'User', key: 'user', render: (_, p) => <UserCell user={p.user} /> },
                { title: 'Plan', key: 'plan', render: (_, p) => p.plan?.name ?? p.name },
                {
                  title: 'Amount',
                  dataIndex: 'price',
                  align: 'right',
                  render: (v) => <span className="font-semibold">{formatMoney(v)}</span>,
                },
                { title: 'Date', dataIndex: 'createdAt', render: (d) => formatDate(d) },
                { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
              ]}
            />
          )}
        </section>
      </div>
    </div>
  );
}

function MobileUsers({ users, loading }: { users?: User[]; loading: boolean }) {
  if (loading) return <Skeleton avatar active paragraph={{ rows: 3 }} />;
  if (!users?.length) return <EmptyState compact title="No users yet" />;
  return (
    <ul className="m-0 list-none divide-y divide-border p-0">
      {users.map((u) => (
        <li key={u._id} className="flex items-center justify-between gap-3 py-3">
          <Link to={`/users/${u._id}`} className="min-w-0 flex-1">
            <UserCell user={u} />
          </Link>
          <StatusBadge status={u.is_suspended ? 'suspended' : u.status} />
        </li>
      ))}
    </ul>
  );
}

function MobilePayments({ payments, loading }: { payments?: Subscription[]; loading: boolean }) {
  if (loading) return <Skeleton avatar active paragraph={{ rows: 3 }} />;
  if (!payments?.length) return <EmptyState compact title="No payments yet" />;
  return (
    <ul className="m-0 list-none divide-y divide-border p-0">
      {payments.map((p) => (
        <li key={p._id} className="py-3">
          <Link to={`/payments?view=${p._id}`} className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <UserCell user={p.user} />
            </div>
            <div className="text-right">
              <p className="m-0 font-semibold text-text">{formatMoney(p.price)}</p>
              <p className="caption m-0">{p.plan?.name ?? p.name}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
