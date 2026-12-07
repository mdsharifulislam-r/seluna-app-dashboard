import { useEffect, useState } from 'react';
import { Alert, App, Button, Input, Modal, Radio, Skeleton } from 'antd';
import { CheckCircleFilled, ExclamationCircleFilled } from '@ant-design/icons';
import { useGetPlansQuery } from '@/api/plansApi';
import {
  type CancelMode,
  useCancelSubscriptionMutation,
  useChangeSubscriptionPlanMutation,
} from '@/api/subscriptionsApi';
import type { Subscription } from '@/api/types';
import { EmptyState } from '@/components/EmptyState';
import { getErrorMessage } from '@/utils/errors';
import { formatDate, formatMoney, planPeriod } from '@/utils/format';

// ---------- Change plan ----------
export function ChangePlanModal({ sub, onClose }: { sub: Subscription | null; onClose: () => void }) {
  const { message } = App.useApp();
  const { data: plans, isLoading } = useGetPlansQuery(undefined, { skip: !sub });
  const [selected, setSelected] = useState<string | null>(null);
  const [change, { isLoading: saving }] = useChangeSubscriptionPlanMutation();
  const currentId = sub?.plan?._id;
  const active = (plans ?? []).filter((p) => p.status === 'active');

  useEffect(() => {
    setSelected(null);
  }, [sub]);

  const confirm = async () => {
    if (!sub || !selected) return;
    try {
      await change({ id: sub._id, planId: selected }).unwrap();
      const plan = active.find((p) => p._id === selected);
      message.success(`${sub.user?.name ?? 'Subscriber'} moved to ${plan?.name ?? 'the new plan'}`);
      onClose();
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={!!sub}
      onCancel={onClose}
      title="Change plan"
      width={560}
      destroyOnClose
      footer={[
        <Button key="c" onClick={onClose}>
          Cancel
        </Button>,
        <Button key="ok" type="primary" disabled={!selected} loading={saving} onClick={confirm}>
          Change plan
        </Button>,
      ]}
    >
      {sub && (
        <p className="m-0 mb-4 text-muted">
          <span className="font-semibold text-text">{sub.user?.name}</span> is currently on{' '}
          <span className="font-semibold text-text">{sub.plan?.name ?? sub.name}</span>. Stripe will prorate the
          difference.
        </p>
      )}
      {isLoading ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : !active.length ? (
        <EmptyState compact title="No active plans" description="Activate a plan first." />
      ) : (
        <div role="radiogroup" aria-label="Choose a plan" className="space-y-2">
          {active.map((p) => {
            const isCurrent = p._id === currentId;
            const isSelected = p._id === selected;
            return (
              <button
                key={p._id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isCurrent}
                onClick={() => setSelected(p._id)}
                className="flex w-full items-center gap-3 rounded-[14px] p-4 text-left text-text transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  cursor: isCurrent ? 'not-allowed' : 'pointer',
                  background: isSelected ? 'var(--surface-3)' : 'var(--surface-2)',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">
                    {p.name} {isCurrent && <span className="ml-1 text-[12px] font-medium text-muted">(current)</span>}
                  </span>
                  {p.subtitle && <span className="block truncate text-[12px] text-muted">{p.subtitle}</span>}
                </span>
                <span className="text-right">
                  <span className="block font-bold">{formatMoney(p.price)}</span>
                  <span className="block text-[12px] text-muted">/ {planPeriod(p)}</span>
                </span>
                {isSelected && <CheckCircleFilled style={{ color: 'var(--primary)', fontSize: 18 }} />}
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

// ---------- Cancel ----------
export function CancelSubscriptionModal({ sub, onClose }: { sub: Subscription | null; onClose: () => void }) {
  const { message } = App.useApp();
  const [mode, setMode] = useState<CancelMode>('period_end');
  const [reason, setReason] = useState('');
  const [cancel, { isLoading }] = useCancelSubscriptionMutation();

  useEffect(() => {
    if (sub) {
      setMode('period_end');
      setReason('');
    }
  }, [sub]);

  const confirm = async () => {
    if (!sub) return;
    try {
      await cancel({ id: sub._id, mode, reason: reason.trim() || undefined }).unwrap();
      message.success(
        mode === 'immediate'
          ? `${sub.user?.name ?? 'Subscription'} was cancelled immediately`
          : `${sub.user?.name ?? 'Subscription'} will end on ${formatDate(sub.endDate)}`,
      );
      onClose();
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={!!sub}
      onCancel={onClose}
      width={500}
      destroyOnClose
      title={
        <span className="flex items-center gap-2">
          <ExclamationCircleFilled style={{ color: 'var(--danger)' }} /> Cancel subscription
        </span>
      }
      footer={[
        <Button key="c" onClick={onClose} disabled={isLoading}>
          Keep subscription
        </Button>,
        <Button key="ok" type="primary" danger loading={isLoading} onClick={confirm}>
          Cancel subscription
        </Button>,
      ]}
    >
      {sub && (
        <p className="m-0 mb-4 font-semibold text-text">
          {sub.user?.name} · {sub.plan?.name ?? sub.name} ({formatMoney(sub.price)})
        </p>
      )}
      <Radio.Group value={mode} onChange={(e) => setMode(e.target.value)} className="w-full">
        <div className="space-y-2">
          <Radio value="period_end" className="!flex w-full rounded-[14px] border border-border bg-surface-2 p-3">
            <span className="block font-semibold">Cancel at end of billing period</span>
            <span className="block text-[12px] text-muted">
              Stays active until {sub ? formatDate(sub.endDate) : 'the period ends'}, then won&apos;t renew.
            </span>
          </Radio>
          <Radio value="immediate" className="!flex w-full rounded-[14px] border border-border bg-surface-2 p-3">
            <span className="block font-semibold">Cancel immediately</span>
            <span className="block text-[12px] text-muted">
              Cancels on Stripe now and marks the subscription inactive.
            </span>
          </Radio>
        </div>
      </Radio.Group>
      {mode === 'immediate' && (
        <Alert className="mt-3" type="warning" showIcon message="The member loses premium access right away." />
      )}
      <label htmlFor="cancel-reason" className="caption mb-1 mt-4 block">
        Reason (optional)
      </label>
      <Input.TextArea
        id="cancel-reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        autoSize={{ minRows: 3, maxRows: 6 }}
        maxLength={500}
        showCount
        placeholder="Why is this subscription being cancelled?"
      />
    </Modal>
  );
}
