import { Button, Drawer, Skeleton } from 'antd';
import { DeleteOutlined, GlobalOutlined, LockOutlined } from '@ant-design/icons';
import { useGetTripQuery } from '@/api/tripsApi';
import type { Trip } from '@/api/types';
import { CoverImage } from '@/components/CoverImage';
import { ErrorState } from '@/components/ErrorState';
import { ChipList, InfoRow } from '@/components/InfoRow';
import { OwnerCard } from '@/components/OwnerCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useIsMobile } from '@/hooks/useIsMobile';
import { formatDate, formatDateRange, formatLocation } from '@/utils/format';

interface Props {
  id?: string;
  onClose: () => void;
  onDelete: (trip: Trip) => void;
}

export function TripDrawer({ id, onClose, onDelete }: Props) {
  const isMobile = useIsMobile();
  const { data: trip, isLoading, isFetching, isError, error, refetch } = useGetTripQuery(id!, { skip: !id });

  return (
    <Drawer
      open={!!id}
      onClose={onClose}
      width={isMobile ? '100%' : 560}
      title="Trip details"
      destroyOnClose
      extra={
        trip && trip.status !== 'deleted' ? (
          <Button danger icon={<DeleteOutlined />} onClick={() => onDelete(trip)}>
            Delete
          </Button>
        ) : null
      }
    >
      {isLoading || (isFetching && !trip) ? (
        <>
          <div className="h-[220px] animate-pulse rounded-[16px] bg-surface-2" />
          <Skeleton active className="mt-5" paragraph={{ rows: 6 }} />
        </>
      ) : isError || !trip ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <div className="space-y-5">
          <CoverImage src={trip.cover_image} alt={trip.name} width="100%" height={220} rounded={16} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="section-title !text-[20px]">{trip.name}</h2>
              <StatusBadge status={trip.status} />
            </div>
            <p className="m-0 mt-1 text-muted">{formatLocation(trip.city, trip.country)}</p>
          </div>
          {trip.description && (
            <p className="m-0 whitespace-pre-line text-[14px] leading-6 text-text">{trip.description}</p>
          )}
          <dl className="m-0">
            <InfoRow label="Dates">{formatDateRange(trip.start_date, trip.end_date)}</InfoRow>
            <InfoRow label="Visibility">
              {trip.is_public ? (
                <span>
                  <GlobalOutlined /> Public
                </span>
              ) : (
                <span>
                  <LockOutlined /> Private
                </span>
              )}
            </InfoRow>
            <InfoRow label="Travel type">
              <ChipList items={trip.travel_type} />
            </InfoRow>
            <InfoRow label="Looking for">
              <ChipList items={trip.looking_for} />
            </InfoRow>
            <InfoRow label="Created">{formatDate(trip.createdAt)}</InfoRow>
          </dl>
          <OwnerCard user={trip.user} label="Owner" />
        </div>
      )}
    </Drawer>
  );
}
