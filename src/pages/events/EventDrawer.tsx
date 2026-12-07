import { useEffect, useState } from 'react';
import { Button, Drawer, List, Progress, Skeleton, Tabs } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useGetEventMembersQuery, useGetEventQuery } from '@/api/eventsApi';
import type { EventItem } from '@/api/types';
import { CoverImage } from '@/components/CoverImage';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ChipList, InfoRow } from '@/components/InfoRow';
import { OwnerCard } from '@/components/OwnerCard';
import { StatusBadge } from '@/components/StatusBadge';
import { UserCell } from '@/components/UserCell';
import { useIsMobile } from '@/hooks/useIsMobile';
import { formatDate, formatLocation, fromNow } from '@/utils/format';

export function formatEventTime(e: Pick<EventItem, 'date' | 'startTime' | 'endTime'>) {
  const time = [e.startTime, e.endTime].filter(Boolean).join(' – ');
  return { date: formatDate(e.date), time: time || undefined };
}

export function JoinedProgress({ joined = 0, max = 0 }: { joined?: number; max?: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((joined / max) * 100)) : 0;
  return (
    <div className="min-w-[110px]">
      <span className="text-[13px] font-semibold text-text">
        {joined} <span className="font-normal text-muted">/ {max || '∞'}</span>
      </span>
      <Progress percent={pct} showInfo={false} size="small" strokeColor="var(--primary)" aria-label={`${pct}% full`} />
    </div>
  );
}

function MembersTab({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetEventMembersQuery({ id, page, limit: 10 });
  if (isError) return <ErrorState error={error} onRetry={refetch} />;
  return (
    <List
      loading={isFetching && !isLoading}
      dataSource={data?.data ?? []}
      locale={{
        emptyText: isLoading ? (
          <Skeleton avatar active paragraph={{ rows: 3 }} />
        ) : (
          <EmptyState compact title="No one has joined yet" />
        ),
      }}
      pagination={
        (data?.pagination.total ?? 0) > 10
          ? {
              current: page,
              pageSize: 10,
              total: data?.pagination.total,
              onChange: setPage,
              size: 'small',
              align: 'center',
            }
          : false
      }
      renderItem={(m) => (
        <List.Item key={m._id} extra={<span className="text-[12px] text-muted">Joined {fromNow(m.createdAt)}</span>}>
          <Link to={`/users/${m.user?._id}`} className="min-w-0 flex-1">
            <UserCell user={m.user} />
          </Link>
        </List.Item>
      )}
    />
  );
}

interface Props {
  id?: string;
  onClose: () => void;
  onDelete: (event: EventItem) => void;
}

export function EventDrawer({ id, onClose, onDelete }: Props) {
  const isMobile = useIsMobile();
  const [tab, setTab] = useState('info');
  const { data: ev, isLoading, isError, error, refetch } = useGetEventQuery(id!, { skip: !id });

  useEffect(() => {
    if (id) setTab('info');
  }, [id]);

  return (
    <Drawer
      open={!!id}
      onClose={onClose}
      width={isMobile ? '100%' : 600}
      title="Event details"
      destroyOnClose
      extra={
        ev && ev.status !== 'deleted' ? (
          <Button danger icon={<DeleteOutlined />} onClick={() => onDelete(ev)}>
            Delete
          </Button>
        ) : null
      }
    >
      {isLoading ? (
        <>
          <div className="h-[220px] animate-pulse rounded-[16px] bg-surface-2" />
          <Skeleton active className="mt-5" paragraph={{ rows: 6 }} />
        </>
      ) : isError || !ev ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <div className="space-y-5">
          <CoverImage src={ev.cover_image} alt={ev.title} width="100%" height={220} rounded={16} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="section-title !text-[20px]">{ev.title}</h2>
              <StatusBadge status={ev.status} />
            </div>
            <p className="m-0 mt-1 text-muted">
              {ev.category && <span className="capitalize">{ev.category} · </span>}
              {formatLocation(ev.city, ev.country)}
            </p>
          </div>
          <Tabs
            activeKey={tab}
            onChange={setTab}
            items={[
              {
                key: 'info',
                label: 'Info',
                children: (
                  <div className="space-y-5">
                    {ev.about && <p className="m-0 whitespace-pre-line text-[14px] leading-6">{ev.about}</p>}
                    <dl className="m-0">
                      <InfoRow label="Date & time">
                        {formatEventTime(ev).date}
                        {formatEventTime(ev).time && <span className="text-muted"> · {formatEventTime(ev).time}</span>}
                      </InfoRow>
                      <InfoRow label="Joined">
                        <JoinedProgress joined={ev.total_joined} max={ev.max_joiners} />
                      </InfoRow>
                      <InfoRow label="Price">{ev.is_paid ? 'Paid' : 'Free'}</InfoRow>
                      <InfoRow label="Open to join">{ev.open_to_join ? 'Yes' : 'No (approval needed)'}</InfoRow>
                      <InfoRow label="Age range">
                        {ev.min_age ?? 'any'} – {ev.max_age === 'any' || ev.max_age == null ? 'any' : ev.max_age}
                      </InfoRow>
                      <InfoRow label="Languages">
                        <ChipList items={ev.languages} />
                      </InfoRow>
                      <InfoRow label="Created">{formatDate(ev.createdAt)}</InfoRow>
                    </dl>
                    <OwnerCard user={ev.author} label="Host" />
                  </div>
                ),
              },
              {
                key: 'members',
                label: `Members (${ev.total_joined ?? 0})`,
                children: <MembersTab id={ev._id} />,
              },
            ]}
          />
        </div>
      )}
    </Drawer>
  );
}
