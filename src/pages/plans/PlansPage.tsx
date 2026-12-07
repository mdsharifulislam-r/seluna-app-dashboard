import { useState } from 'react';
import { Alert, App, Button, Skeleton, Switch, Tooltip } from 'antd';
import { CheckOutlined, DeleteOutlined, EditOutlined, LinkOutlined, PlusOutlined } from '@ant-design/icons';
import { useDeletePlanMutation, useGetPlansQuery, useUpdatePlanMutation } from '@/api/plansApi';
import type { Plan } from '@/api/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { getErrorMessage } from '@/utils/errors';
import { formatMoney, planPeriod } from '@/utils/format';
import { PlanFormModal } from './PlanFormModal';

function PlanCard({ plan, onEdit, onDelete }: { plan: Plan; onEdit: () => void; onDelete: () => void }) {
  const { message } = App.useApp();
  const [update, { isLoading }] = useUpdatePlanMutation();
  const active = plan.status === 'active';

  const toggle = async (checked: boolean) => {
    try {
      await update({ id: plan._id, status: checked ? 'active' : 'inactive' }).unwrap();
      message.success(`${plan.name} is now ${checked ? 'active' : 'inactive'}`);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  return (
    <article
      className={`seluna-card relative flex h-full flex-col ${active ? '' : 'opacity-80'}`}
      style={active ? { borderColor: 'var(--border-strong)' } : undefined}
      aria-label={`${plan.name} plan`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="m-0 text-[18px] font-semibold text-text">{plan.name}</h3>
          {plan.subtitle && <p className="m-0 mt-1 text-[13px] text-muted">{plan.subtitle}</p>}
        </div>
        <StatusBadge status={plan.status} />
      </div>
      <div className="mt-5 flex items-baseline gap-1.5">
        <span
          className="text-[40px] font-bold leading-none"
          style={{
            background: 'var(--primary-gradient)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {formatMoney(plan.price)}
        </span>
        <span className="text-[14px] text-muted">/ {planPeriod(plan)}</span>
      </div>
      <ul className="m-0 mt-5 flex-1 list-none space-y-2.5 p-0">
        {plan.features?.map((f, i) => (
          <li key={`${f}-${i}`} className="flex items-start gap-2.5 text-[14px] text-text">
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px]"
              style={{ background: 'rgba(201,162,126,.16)', color: 'var(--primary)' }}
              aria-hidden
            >
              <CheckOutlined />
            </span>
            {f}
          </li>
        ))}
      </ul>
      {plan.paymentLink && (
        <a href={plan.paymentLink} target="_blank" rel="noopener noreferrer" className="mt-4 text-[12px]">
          <LinkOutlined /> Stripe payment link
        </a>
      )}
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-4">
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted">
          <Switch checked={active} loading={isLoading} onChange={toggle} aria-label={`${plan.name} active`} />
          {active ? 'Active' : 'Inactive'}
        </label>
        <div className="flex gap-1">
          <Tooltip title="Edit">
            <Button type="text" icon={<EditOutlined />} aria-label={`Edit ${plan.name}`} onClick={onEdit} />
          </Tooltip>
          <Tooltip title="Delete">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={`Delete ${plan.name}`}
              onClick={onDelete}
            />
          </Tooltip>
        </div>
      </div>
    </article>
  );
}

export default function PlansPage() {
  const { message } = App.useApp();
  const { data, isLoading, isError, error, refetch } = useGetPlansQuery();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [toDelete, setToDelete] = useState<Plan | null>(null);
  const [deletePlan, { isLoading: deleting }] = useDeletePlanMutation();

  const plans = [...(data ?? [])].sort((a, b) =>
    a.status === b.status ? a.price - b.price : a.status === 'active' ? -1 : 1,
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deletePlan(toDelete._id).unwrap();
      message.success(`${toDelete.name} was deleted and its Stripe product archived`);
      setToDelete(null);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Subscription plans"
        subtitle="Pricing shown to members in the app. Inactive plans are hidden from new subscribers."
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            New Plan
          </Button>
        }
      />
      <Alert
        className="mb-5"
        type="info"
        showIcon
        message="Changing the price creates a new Stripe price. Existing subscribers keep their current price."
      />
      {isError ? (
        <div className="seluna-card">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="seluna-card">
              <Skeleton active paragraph={{ rows: 7 }} />
            </div>
          ))}
        </div>
      ) : !plans.length ? (
        <div className="seluna-card">
          <EmptyState
            title="No plans yet"
            description="Create your first subscription plan to start accepting payments."
            action={
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
                New Plan
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((p) => (
            <PlanCard
              key={p._id}
              plan={p}
              onEdit={() => {
                setEditing(p);
                setFormOpen(true);
              }}
              onDelete={() => setToDelete(p)}
            />
          ))}
        </div>
      )}

      <PlanFormModal open={formOpen} plan={editing} onClose={() => setFormOpen(false)} />
      <ConfirmModal
        open={!!toDelete}
        title="Delete plan"
        itemName={toDelete ? `${toDelete.name} · ${formatMoney(toDelete.price)} / ${planPeriod(toDelete)}` : undefined}
        description="The plan will be removed and its Stripe product archived. New members won't be able to subscribe to it."
        confirmText="Delete plan"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
