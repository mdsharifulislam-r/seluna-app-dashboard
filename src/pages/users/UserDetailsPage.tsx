import { Button, Image, Skeleton, Table, Tabs } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CompassOutlined,
  HeartOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  StopOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useGetUserDetailsQuery } from '@/api/usersApi';
import type { EventItem, Subscription, Trip } from '@/api/types';
import { CoverImage } from '@/components/CoverImage';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ChipList, InfoRow } from '@/components/InfoRow';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { UserAvatar } from '@/components/UserCell';
import { useIsMobile } from '@/hooks/useIsMobile';
import { fileUrl, formatDate, formatDateRange, formatLocation, formatMoney } from '@/utils/format';
import { DECLINE_REASON_LABEL, IdentityBadge, IdentityMark, identityStatusOf } from '@/components/IdentityBadge';
import { VerifiedMark } from './UsersPage';
import { useIdentityDecision } from './useIdentityDecision';
import { isSuspended, useUserStatusDialog } from './useUserStatusDialog';

export default function UserDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { data, isLoading, isError, error, refetch } = useGetUserDetailsQuery(id, { skip: !id });
  const statusDialog = useUserStatusDialog();
  const identity = useIdentityDecision();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="seluna-card">
          <Skeleton avatar={{ size: 72 }} active paragraph={{ rows: 2 }} />
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="seluna-card">
              <Skeleton active paragraph={{ rows: 1 }} />
            </div>
          ))}
        </div>
        <div className="seluna-card">
          <Skeleton active paragraph={{ rows: 6 }} />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="seluna-card">
        <ErrorState error={error} onRetry={refetch} />
      </div>
    );
  }

  const { user, stats, recent_trips, recent_events, subscription_history } = data;
  const suspended = isSuspended(user);

  const tripsTable = (
    <Table<Trip>
      rowKey="_id"
      dataSource={recent_trips}
      pagination={false}
      scroll={{ x: 640 }}
      onRow={(t) => ({ onClick: () => navigate(`/trips?view=${t._id}`), className: 'cursor-pointer' })}
      locale={{ emptyText: <EmptyState compact title="No trips yet" /> }}
      columns={[
        {
          title: 'Trip',
          key: 'trip',
          render: (_, t) => (
            <div className="flex items-center gap-3">
              <CoverImage src={t.cover_image} alt={t.name} width={56} height={40} preview={false} />
              <span className="font-semibold">{t.name}</span>
            </div>
          ),
        },
        { title: 'Destination', key: 'dest', render: (_, t) => formatLocation(t.city, t.country) },
        { title: 'Dates', key: 'dates', render: (_, t) => formatDateRange(t.start_date, t.end_date) },
        { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
      ]}
    />
  );

  const eventsTable = (
    <Table<EventItem>
      rowKey="_id"
      dataSource={recent_events}
      pagination={false}
      scroll={{ x: 640 }}
      onRow={(e) => ({ onClick: () => navigate(`/events?view=${e._id}`), className: 'cursor-pointer' })}
      locale={{ emptyText: <EmptyState compact title="No events yet" /> }}
      columns={[
        {
          title: 'Event',
          key: 'event',
          render: (_, e) => (
            <div className="flex items-center gap-3">
              <CoverImage src={e.cover_image} alt={e.title} width={56} height={40} preview={false} />
              <span className="font-semibold">{e.title}</span>
            </div>
          ),
        },
        { title: 'Date', dataIndex: 'date', render: (d) => formatDate(d) },
        { title: 'Location', key: 'loc', render: (_, e) => formatLocation(e.city, e.country) },
        { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
      ]}
    />
  );

  const subsTable = (
    <Table<Subscription>
      rowKey="_id"
      dataSource={subscription_history}
      pagination={false}
      scroll={{ x: 600 }}
      onRow={(s) => ({ onClick: () => navigate(`/payments?view=${s._id}`), className: 'cursor-pointer' })}
      locale={{
        emptyText: <EmptyState compact title="No subscriptions" description="This member is on the free plan." />,
      }}
      columns={[
        {
          title: 'Plan',
          key: 'plan',
          render: (_, s) => <span className="font-semibold">{s.plan?.name ?? s.name}</span>,
        },
        { title: 'Amount', dataIndex: 'price', render: (v) => formatMoney(v) },
        { title: 'Period', key: 'period', render: (_, s) => formatDateRange(s.startDate, s.endDate) },
        { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s} /> },
      ]}
    />
  );

  return (
    <div className="space-y-4">
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} className="!px-2">
        Back
      </Button>

      {/* Header */}
      <section className="seluna-card">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <UserAvatar src={user.image} name={user.name} size={isMobile ? 72 : 88} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="page-title !text-[22px]">{user.name}</h2>
              <IdentityMark user={user} />
              <IdentityBadge user={user} />
              <VerifiedMark verified={user.verified} />
              <StatusBadge status={suspended ? 'suspended' : user.status} />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
              <a href={`mailto:${user.email}`} className="!text-muted hover:!text-primary">
                <MailOutlined /> {user.email}
              </a>
              {user.contact && (
                <a href={`tel:${user.contact}`} className="!text-muted hover:!text-primary">
                  <PhoneOutlined /> {user.contact}
                </a>
              )}
              <span>Joined {formatDate(user.createdAt)}</span>
            </div>
          </div>
          <Button
            danger={!suspended}
            icon={suspended ? <CheckCircleOutlined /> : <StopOutlined />}
            onClick={() => statusDialog.open(user)}
          >
            {suspended ? 'Activate' : 'Suspend'}
          </Button>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard size="sm" label="Trips" icon={<CompassOutlined />} value={stats.trips} />
        <StatCard size="sm" label="Events created" icon={<CalendarOutlined />} value={stats.events_created} />
        <StatCard size="sm" label="Events joined" icon={<HeartOutlined />} value={stats.events_joined} />
        <StatCard size="sm" label="Friends" icon={<TeamOutlined />} value={stats.friends} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        {/* Identity verification */}
        <section className="seluna-card xl:col-span-5" aria-label="Identity verification">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-border-strong bg-surface-3 text-[22px]"
              style={{ color: 'var(--primary)' }}
            >
              <SafetyCertificateOutlined />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="section-title !text-[16px]">Identity verification</h3>
                <IdentityBadge user={user} />
              </div>
              <p className="m-0 mt-1 text-[13px] text-muted">
                {identityStatusOf(user) === 'approved'
                  ? `Verified woman, 18+${user.verified_at ? ` · since ${formatDate(user.verified_at)}` : ''}${
                      user.verification_provider ? ` · via ${user.verification_provider}` : ''
                    }`
                  : user.verification_decline_reason
                    ? DECLINE_REASON_LABEL[user.verification_decline_reason]
                    : user.verification_status === 'manual_review_requested'
                      ? 'She asked for a manual review. Check her profile and photos before deciding.'
                      : 'Seluna is women-only: members need a Veriff ID + selfie check (18+, female) to use the app.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {identityStatusOf(user) !== 'approved' && (
                <Button type="primary" icon={<SafetyCertificateOutlined />} onClick={() => identity.approve(user)}>
                  Approve
                </Button>
              )}
              {identityStatusOf(user) === 'approved' || user.verification_status !== 'declined' ? (
                <Button danger icon={<CloseCircleOutlined />} onClick={() => identity.decline(user)}>
                  {identityStatusOf(user) === 'approved' ? 'Revoke' : 'Decline'}
                </Button>
              ) : null}
            </div>
          </div>
        </section>

        {/* Profile info */}
        <section className="seluna-card xl:col-span-2" aria-label="Profile">
          <h3 className="section-title mb-2 !text-[16px]">Profile</h3>
          <dl className="m-0">
            <InfoRow label="Bio">
              {user.bio ? (
                <p className="m-0 whitespace-pre-line">{user.bio}</p>
              ) : (
                <span className="text-muted">No bio</span>
              )}
            </InfoRow>
            <InfoRow label="Age">
              {user.age ?? '—'}
              {user.date_of_birth && <span className="ml-2 text-muted">({formatDate(user.date_of_birth)})</span>}
            </InfoRow>
            <InfoRow label="Location">{formatLocation(user.city, user.country)}</InfoRow>
            <InfoRow label="Gender">
              <span className="capitalize">{user.gender ?? '—'}</span>
            </InfoRow>
            <InfoRow label="Interests">
              <ChipList items={user.interests} />
            </InfoRow>
            <InfoRow label="Languages">
              <ChipList items={user.languages} />
            </InfoRow>
            <InfoRow label="Onboarding">{user.is_onboarding_completed ? 'Completed' : 'Not completed'}</InfoRow>
          </dl>
          <h3 className="section-title mb-3 mt-5 !text-[16px]">Gallery</h3>
          {user.gallery?.length ? (
            <Image.PreviewGroup>
              <div className="grid grid-cols-3 gap-2">
                {user.gallery.map((g, i) => (
                  <Image
                    key={`${g}-${i}`}
                    src={fileUrl(g)}
                    alt={`${user.name} gallery photo ${i + 1}`}
                    className="aspect-square w-full rounded-[12px] object-cover"
                    rootClassName="block w-full"
                    style={{ aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 12 }}
                  />
                ))}
              </div>
            </Image.PreviewGroup>
          ) : (
            <p className="m-0 text-[13px] text-muted">No photos uploaded.</p>
          )}
        </section>

        {/* Activity tabs */}
        <section className="seluna-card xl:col-span-3" aria-label="Activity">
          <Tabs
            items={[
              { key: 'trips', label: `Trips (${recent_trips.length})`, children: tripsTable },
              { key: 'events', label: `Events (${recent_events.length})`, children: eventsTable },
              { key: 'subs', label: `Subscription history (${subscription_history.length})`, children: subsTable },
            ]}
          />
          <div className="mt-4 flex flex-wrap gap-4">
            <Link to={`/trips?user=${user._id}`} className="text-[13px] font-semibold">
              View all trips by this user <ArrowRightOutlined />
            </Link>
            <Link to={`/events?author=${user._id}`} className="text-[13px] font-semibold">
              View all events by this user <ArrowRightOutlined />
            </Link>
          </div>
        </section>
      </div>
      {statusDialog.modal}
    </div>
  );
}
