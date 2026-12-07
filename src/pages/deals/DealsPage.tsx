import { useState } from 'react';
import { App, Button, Input, Pagination, Select, Skeleton, Tooltip } from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  EnvironmentOutlined,
  GiftOutlined,
  LinkOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useDeleteDealMutation, useGetDealsQuery } from '@/api/dealsApi';
import type { Deal } from '@/api/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { CopyButton } from '@/components/CopyButton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { StatusBadge } from '@/components/StatusBadge';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { getErrorMessage } from '@/utils/errors';
import { fileUrl } from '@/utils/format';
import { DealFormModal } from './DealFormModal';

function DealCard({ deal, onEdit, onDelete }: { deal: Deal; onEdit: () => void; onDelete: () => void }) {
  const img = fileUrl(deal.image);
  let host = deal.ref_url;
  try {
    host = deal.ref_url ? new URL(deal.ref_url).hostname.replace(/^www\./, '') : undefined;
  } catch {
    /* keep raw */
  }
  return (
    <article className="seluna-card flex h-full flex-col overflow-hidden !p-0" aria-label={deal.title}>
      <div className="relative h-44 overflow-hidden bg-surface-3">
        {img ? (
          <img src={img} alt={deal.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-subtle">
            <GiftOutlined style={{ fontSize: 32 }} />
          </div>
        )}
        {typeof deal.discount_percent === 'number' && deal.discount_percent > 0 && (
          <div
            className="absolute left-0 top-4 rounded-r-full py-1 pl-3 pr-4 text-[14px] font-bold"
            style={{
              background: 'var(--primary-gradient)',
              color: 'var(--on-primary)',
              boxShadow: '0 6px 18px -6px rgba(0,0,0,.6)',
            }}
          >
            -{deal.discount_percent}%
          </div>
        )}
        {deal.status && deal.status !== 'active' && (
          <div className="absolute right-3 top-3">
            <StatusBadge status={deal.status} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="m-0 line-clamp-2 text-[15px] font-semibold text-text">{deal.title}</h3>
        {deal.address && (
          <p className="m-0 mt-1 flex items-start gap-1.5 text-[12px] text-muted">
            <EnvironmentOutlined className="mt-0.5" /> <span className="line-clamp-2">{deal.address}</span>
          </p>
        )}
        {deal.description && <p className="m-0 mt-2 line-clamp-2 text-[13px] text-muted">{deal.description}</p>}
        <div className="mt-auto space-y-3 pt-4">
          {deal.coupon_code && (
            <div
              className="flex items-center justify-between rounded-[12px] bg-surface-2 py-1 pl-3 pr-1"
              style={{ border: '1px dashed var(--border-strong)' }}
            >
              <span className="font-mono text-[13px] font-semibold tracking-wider text-primary-light">
                {deal.coupon_code}
              </span>
              <CopyButton value={deal.coupon_code} label="Copy coupon code" />
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            {deal.ref_url ? (
              <a
                href={deal.ref_url}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-[13px] font-semibold"
              >
                <LinkOutlined /> {host}
              </a>
            ) : (
              <span />
            )}
            <div className="flex shrink-0 gap-1">
              <Tooltip title="Edit">
                <Button type="text" icon={<EditOutlined />} aria-label={`Edit ${deal.title}`} onClick={onEdit} />
              </Tooltip>
              <Tooltip title="Delete">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  aria-label={`Delete ${deal.title}`}
                  onClick={onDelete}
                />
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function DealsPage() {
  const url = useUrlState({ limit: 12 });
  const search = useUrlSearch(url);
  const isMobile = useIsMobile();
  const { message } = App.useApp();
  const [editing, setEditing] = useState<Deal | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Deal | null>(null);
  const [deleteDeal, { isLoading: deleting }] = useDeleteDealMutation();
  const sort = url.get('sort') ?? '-createdAt';

  const { data, isLoading, isFetching, isError, error, refetch } = useGetDealsQuery({
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
    sort,
  });

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteDeal(toDelete._id).unwrap();
      message.success(`"${toDelete.title}" was deleted`);
      setToDelete(null);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search deals"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="sm:max-w-sm"
            aria-label="Search deals"
          />
          <Select
            value={sort}
            onChange={(v) => url.set({ sort: v === '-createdAt' ? undefined : v })}
            style={{ minWidth: 160 }}
            aria-label="Sort deals"
            options={[
              { value: '-createdAt', label: 'Newest first' },
              { value: 'createdAt', label: 'Oldest first' },
              { value: '-discount_percent', label: 'Biggest discount' },
              { value: 'title', label: 'Title A–Z' },
            ]}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} className="sm:ml-auto">
            New Deal
          </Button>
        </div>
      </div>

      {isError ? (
        <div className="seluna-card">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="seluna-card overflow-hidden !p-0">
              <div className="h-44 animate-pulse bg-surface-2" />
              <div className="p-4">
                <Skeleton active paragraph={{ rows: 3 }} />
              </div>
            </div>
          ))}
        </div>
      ) : !data?.data.length ? (
        <div className="seluna-card">
          <EmptyState
            title={search.term ? 'No deals match' : 'No deals yet'}
            description={search.term ? 'Try another search.' : 'Create partner offers for Seluna members.'}
            action={
              !search.term && (
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
                  New Deal
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${isFetching ? 'opacity-60' : ''}`}
        >
          {data.data.map((d) => (
            <DealCard
              key={d._id}
              deal={d}
              onEdit={() => {
                setEditing(d);
                setFormOpen(true);
              }}
              onDelete={() => setToDelete(d)}
            />
          ))}
        </div>
      )}

      {(data?.pagination.total ?? 0) > url.limit && (
        <div className="flex justify-center">
          <Pagination
            current={url.page}
            pageSize={url.limit}
            total={data?.pagination.total}
            size={isMobile ? 'small' : 'default'}
            showSizeChanger={!isMobile}
            pageSizeOptions={[12, 24, 48]}
            onChange={(page, limit) => url.set({ page: limit !== url.limit ? 1 : page, limit }, { resetPage: false })}
          />
        </div>
      )}

      <DealFormModal open={formOpen} deal={editing} onClose={() => setFormOpen(false)} />

      <ConfirmModal
        open={!!toDelete}
        title="Delete deal"
        itemName={toDelete?.title}
        description="The deal will be removed from the app for all members."
        confirmText="Delete deal"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
