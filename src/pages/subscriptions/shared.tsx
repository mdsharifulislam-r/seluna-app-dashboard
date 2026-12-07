import { Drawer, Skeleton, Tooltip } from 'antd';
import { useGetSubscriptionQuery } from '@/api/subscriptionsApi';
import type { Subscription } from '@/api/types';
import { CopyButton } from '@/components/CopyButton';
import { ErrorState } from '@/components/ErrorState';
import { InfoRow } from '@/components/InfoRow';
import { OwnerCard } from '@/components/OwnerCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useIsMobile } from '@/hooks/useIsMobile';
import { dayjs, formatDate, formatDateTime, formatMoney, truncateMiddle } from '@/utils/format';

/** "in 12 days" / "3 days ago" — red when already past. */
export function RenewsCell({ endDate, status }: { endDate?: string; status?: string }) {
  if (!endDate) return <span className="text-muted">—</span>;
  const past = dayjs(endDate).isBefore(dayjs());
  return (
    <Tooltip title={formatDate(endDate)}>
      <span className={past || status === 'expired' ? 'font-semibold text-danger' : 'text-text'}>
        {past ? `ended ${dayjs(endDate).fromNow()}` : dayjs(endDate).fromNow()}
      </span>
    </Tooltip>
  );
}

export function TxCell({ txId }: { txId?: string }) {
  if (!txId) return <span className="text-muted">—</span>;
  return (
    <span className="inline-flex items-center gap-1">
      <Tooltip title={txId}>
        <code className="rounded-[6px] bg-surface-3 px-1.5 py-0.5 text-[12px] text-primary-light">
          {truncateMiddle(txId, 8, 4)}
        </code>
      </Tooltip>
      <CopyButton value={txId} label="Copy transaction ID" />
    </span>
  );
}

export function SubscriptionDrawer({ id, onClose }: { id?: string; onClose: () => void }) {
  const isMobile = useIsMobile();
  const { data, isLoading, isError, error, refetch } = useGetSubscriptionQuery(id!, { skip: !id });
  const s = data as Subscription | undefined;
  return (
    <Drawer open={!!id} onClose={onClose} width={isMobile ? '100%' : 520} title="Payment details" destroyOnClose>
      {isLoading ? (
        <Skeleton active paragraph={{ rows: 8 }} />
      ) : isError || !s ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <div className="space-y-5">
          <div className="rounded-[16px] border border-border bg-surface-2 p-5 text-center">
            <p className="caption m-0 uppercase tracking-wider">Amount</p>
            <p className="m-0 mt-1 text-[32px] font-bold text-text">{formatMoney(s.price)}</p>
            <div className="mt-2">
              <StatusBadge status={s.status} />
            </div>
          </div>
          <dl className="m-0">
            <InfoRow label="Plan">
              {s.plan?.name ?? s.name}
              {s.plan?.category && (
                <span className="text-muted">
                  {' '}
                  · {s.plan.duration} {s.plan.category}
                  {(s.plan.duration ?? 1) > 1 ? 's' : ''}
                </span>
              )}
            </InfoRow>
            <InfoRow label="Started">{formatDate(s.startDate)}</InfoRow>
            <InfoRow label="Renews / ends">
              <RenewsCell endDate={s.endDate} status={s.status} />{' '}
              <span className="text-muted">({formatDate(s.endDate)})</span>
            </InfoRow>
            <InfoRow label="Transaction">
              <TxCell txId={s.txId} />
            </InfoRow>
            <InfoRow label="Stripe sub">
              <TxCell txId={s.subscriptionId} />
            </InfoRow>
            <InfoRow label="Created">{formatDateTime(s.createdAt)}</InfoRow>
          </dl>
          <OwnerCard user={s.user} label="Member" />
        </div>
      )}
    </Drawer>
  );
}
