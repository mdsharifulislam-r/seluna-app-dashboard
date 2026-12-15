import { Button, Input, Segmented, type TableProps } from 'antd';
import { CloseCircleOutlined, SafetyCertificateOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useGetUsersQuery } from '@/api/usersApi';
import type { User, UsersQuery } from '@/api/types';
import { DataView, MobileCard } from '@/components/DataView';
import { ErrorState } from '@/components/ErrorState';
import {
  DECLINE_REASON_LABEL,
  IdentityBadge,
  identityFilterParams,
  identityStatusOf,
} from '@/components/IdentityBadge';
import { PageHeader } from '@/components/PageHeader';
import { UserCell } from '@/components/UserCell';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { formatDate, formatLocation } from '@/utils/format';
import { useIdentityDecision } from '../users/useIdentityDecision';

const QUEUES = [
  { value: 'manual_review_requested', label: 'Needs review' },
  { value: 'pending', label: 'In progress' },
  { value: 'declined', label: 'Declined' },
  { value: 'verified', label: 'Verified' },
] as const;

function Actions({ user, onApprove, onDecline }: { user: User; onApprove: () => void; onDecline: () => void }) {
  const approved = identityStatusOf(user) === 'approved';
  return (
    <div className="flex flex-wrap justify-end gap-2" onClick={(e) => e.stopPropagation()}>
      {!approved && (
        <Button size="small" type="primary" icon={<SafetyCertificateOutlined />} onClick={onApprove}>
          Approve
        </Button>
      )}
      {(approved || user.verification_status !== 'declined') && (
        <Button size="small" danger icon={<CloseCircleOutlined />} onClick={onDecline}>
          {approved ? 'Revoke' : 'Decline'}
        </Button>
      )}
    </div>
  );
}

export default function VerificationsPage() {
  const url = useUrlState();
  const search = useUrlSearch(url);
  const navigate = useNavigate();
  const identity = useIdentityDecision();

  const queue = url.get('queue') ?? 'manual_review_requested';
  const query: UsersQuery = {
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
    sort: '-updatedAt',
    ...identityFilterParams(queue),
  };
  const { data, isLoading, isFetching, isError, error, refetch } = useGetUsersQuery(query);

  const columns: TableProps<User>['columns'] = [
    { title: 'Member', key: 'user', width: 260, render: (_, u) => <UserCell user={u} /> },
    { title: 'Location', key: 'location', render: (_, u) => formatLocation(u.city, u.country) },
    { title: 'Age', dataIndex: 'age', width: 70, render: (a) => a ?? '—' },
    { title: 'Status', key: 'identity', width: 140, render: (_, u) => <IdentityBadge user={u} /> },
    {
      title: 'Reason',
      key: 'reason',
      render: (_, u) =>
        u.verification_decline_reason ? (
          <span className="text-[13px] text-muted">{DECLINE_REASON_LABEL[u.verification_decline_reason]}</span>
        ) : (
          <span className="text-subtle">—</span>
        ),
    },
    { title: 'Joined', dataIndex: 'createdAt', width: 120, render: (d) => formatDate(d) },
    {
      title: '',
      key: 'actions',
      width: 200,
      fixed: 'right',
      render: (_, u) => (
        <Actions user={u} onApprove={() => identity.approve(u)} onDecline={() => identity.decline(u)} />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Identity verifications"
        subtitle="Seluna is women-only. Members pass a Veriff ID + selfie check (18+, female). Review the members who asked for a manual decision."
      />

      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Segmented
            value={queue}
            onChange={(v) => url.set({ queue: v === 'manual_review_requested' ? undefined : String(v) })}
            options={QUEUES.map((q) => ({ value: q.value, label: q.label }))}
          />
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search name, email, city or country"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="lg:ml-auto lg:max-w-sm"
            aria-label="Search members"
          />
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
          emptyTitle={queue === 'manual_review_requested' ? 'No reviews waiting' : 'No members here'}
          renderCard={(u) => (
            <MobileCard onClick={() => navigate(`/users/${u._id}`)}>
              <UserCell user={u} />
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <IdentityBadge user={u} />
                <span>{formatLocation(u.city, u.country)}</span>
                {u.verification_decline_reason && (
                  <span className="w-full">{DECLINE_REASON_LABEL[u.verification_decline_reason]}</span>
                )}
              </div>
              <div className="mt-3">
                <Actions user={u} onApprove={() => identity.approve(u)} onDecline={() => identity.decline(u)} />
              </div>
            </MobileCard>
          )}
        />
      )}
    </div>
  );
}
