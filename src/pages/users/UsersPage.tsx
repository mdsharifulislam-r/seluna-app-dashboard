import { Button, Dropdown, Input, Select, Tooltip, type MenuProps, type TableProps } from 'antd';
import {
  CheckCircleFilled,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  MoreOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useGetUsersQuery } from '@/api/usersApi';
import type { User, UsersQuery } from '@/api/types';
import { DataView, MobileCard } from '@/components/DataView';
import { ErrorState } from '@/components/ErrorState';
import { PlanBadge, StatusBadge } from '@/components/StatusBadge';
import { UserCell } from '@/components/UserCell';
import {
  IDENTITY_FILTER_OPTIONS,
  IdentityBadge,
  identityFilterParams,
  identityStatusOf,
} from '@/components/IdentityBadge';
import { useIdentityDecision } from './useIdentityDecision';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { formatDate, formatLocation } from '@/utils/format';
import { isSuspended, useUserStatusDialog } from './useUserStatusDialog';

export function VerifiedMark({ verified }: { verified?: boolean }) {
  return verified ? (
    <Tooltip title="Email verified">
      <CheckCircleFilled style={{ color: 'var(--success)' }} aria-label="Email verified" />
    </Tooltip>
  ) : (
    <Tooltip title="Email not verified">
      <ClockCircleOutlined style={{ color: 'var(--warning)' }} aria-label="Email not verified" />
    </Tooltip>
  );
}

export default function UsersPage() {
  const url = useUrlState();
  const search = useUrlSearch(url);
  const navigate = useNavigate();
  const statusDialog = useUserStatusDialog();
  const identity = useIdentityDecision();

  const status = url.get('status') as UsersQuery['status'];
  const verified = url.get('verified') as UsersQuery['verified'];
  const identityFilter = url.get('identity');
  const sort = url.get('sort') ?? '-createdAt';

  const query: UsersQuery = {
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
    status,
    verified,
    sort,
    ...identityFilterParams(identityFilter),
  };
  const { data, isLoading, isFetching, isError, error, refetch } = useGetUsersQuery(query);

  const actionsMenu = (u: User): MenuProps => ({
    items: [
      { key: 'view', icon: <EyeOutlined />, label: 'View' },
      ...(identityStatusOf(u) !== 'approved'
        ? [{ key: 'approve', icon: <SafetyCertificateOutlined />, label: 'Approve identity' }]
        : [{ key: 'decline', icon: <CloseCircleOutlined />, label: 'Revoke identity', danger: true }]),
      isSuspended(u)
        ? { key: 'activate', icon: <CheckCircleOutlined />, label: 'Activate' }
        : { key: 'suspend', icon: <StopOutlined />, label: 'Suspend', danger: true },
    ],
    onClick: ({ key, domEvent }) => {
      domEvent.stopPropagation();
      if (key === 'view') navigate(`/users/${u._id}`);
      else if (key === 'approve') identity.approve(u);
      else if (key === 'decline') identity.decline(u);
      else statusDialog.open(u);
    },
  });

  const columns: TableProps<User>['columns'] = [
    { title: 'User', key: 'user', width: 260, render: (_, u) => <UserCell user={u} /> },
    { title: 'Location', key: 'location', render: (_, u) => formatLocation(u.city, u.country) },
    { title: 'Age', dataIndex: 'age', width: 70, render: (a) => a ?? '—' },
    {
      title: 'Plan',
      key: 'plan',
      render: (_, u) => <PlanBadge name={u.subscription?.status === 'active' ? u.subscription.name : null} />,
    },
    {
      title: 'Identity',
      key: 'identity',
      width: 130,
      render: (_, u) => <IdentityBadge user={u} />,
    },
    {
      title: 'Email',
      dataIndex: 'verified',
      width: 80,
      align: 'center',
      render: (v) => <VerifiedMark verified={v} />,
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, u) => <StatusBadge status={isSuspended(u) ? 'suspended' : u.status} />,
    },
    { title: 'Joined', dataIndex: 'createdAt', render: (d) => formatDate(d) },
    {
      title: '',
      key: 'actions',
      width: 64,
      fixed: 'right',
      render: (_, u) => (
        <Dropdown menu={actionsMenu(u)} trigger={['click']} placement="bottomRight">
          <Button
            type="text"
            icon={<MoreOutlined />}
            aria-label={`Actions for ${u.name}`}
            onClick={(e) => e.stopPropagation()}
          />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search name, email, phone, city or country"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="lg:max-w-md"
            aria-label="Search users"
          />
          <div className="flex flex-wrap gap-3 lg:ml-auto">
            <Select
              value={status ?? 'all'}
              onChange={(v) => url.set({ status: v })}
              style={{ minWidth: 150 }}
              aria-label="Filter by status"
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'suspended', label: 'Suspended' },
              ]}
            />
            <Select
              value={verified ?? 'all'}
              onChange={(v) => url.set({ verified: v })}
              style={{ minWidth: 150 }}
              aria-label="Filter by email verification"
              options={[
                { value: 'all', label: 'Any email status' },
                { value: 'true', label: 'Email verified' },
                { value: 'false', label: 'Email not verified' },
              ]}
            />
            <Select
              value={identityFilter ?? 'all'}
              onChange={(v) => url.set({ identity: v === 'all' ? undefined : v })}
              style={{ minWidth: 170 }}
              aria-label="Filter by identity verification"
              options={IDENTITY_FILTER_OPTIONS}
            />
            <Select
              value={sort}
              onChange={(v) => url.set({ sort: v === '-createdAt' ? undefined : v })}
              style={{ minWidth: 150 }}
              aria-label="Sort users"
              options={[
                { value: '-createdAt', label: 'Newest first' },
                { value: 'createdAt', label: 'Oldest first' },
                { value: 'name', label: 'Name A–Z' },
              ]}
            />
          </div>
        </div>
      </div>

      {isError ? (
        <div className="seluna-card">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <DataView<User>
          columns={columns}
          data={data?.data}
          pagination={data?.pagination}
          page={url.page}
          limit={url.limit}
          onPageChange={(page, limit) => url.set({ page, limit }, { resetPage: false })}
          isLoading={isLoading}
          isFetching={isFetching}
          scrollX={1100}
          onRowClick={(u) => navigate(`/users/${u._id}`)}
          emptyTitle={search.term || status || verified || identityFilter ? 'No users match' : 'No users yet'}
          renderCard={(u) => (
            <MobileCard onClick={() => navigate(`/users/${u._id}`)}>
              <div className="flex items-start justify-between gap-3">
                <UserCell user={u} />
                <Dropdown menu={actionsMenu(u)} trigger={['click']}>
                  <Button
                    type="text"
                    size="small"
                    icon={<MoreOutlined />}
                    aria-label={`Actions for ${u.name}`}
                    onClick={(e) => e.stopPropagation()}
                  />
                </Dropdown>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <StatusBadge status={isSuspended(u) ? 'suspended' : u.status} />
                <PlanBadge name={u.subscription?.status === 'active' ? u.subscription.name : null} />
                <IdentityBadge user={u} />
                <VerifiedMark verified={u.verified} />
                <span>{formatLocation(u.city, u.country)}</span>
                <span className="ml-auto">{formatDate(u.createdAt)}</span>
              </div>
            </MobileCard>
          )}
        />
      )}
      {statusDialog.modal}
    </div>
  );
}
