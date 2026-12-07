import { useEffect, useState, type ReactNode } from 'react';
import { Button, Input, Modal } from 'antd';
import { ExclamationCircleFilled } from '@ant-design/icons';

interface Props {
  open: boolean;
  title: string;
  /** Name of the item being acted on, shown in bold. */
  itemName?: ReactNode;
  description?: ReactNode;
  confirmText?: string;
  danger?: boolean;
  withReason?: boolean;
  reasonPlaceholder?: string;
  loading?: boolean;
  onConfirm: (reason?: string) => void | Promise<unknown>;
  onCancel: () => void;
  children?: ReactNode;
}

/** Confirmation dialog for destructive actions; names the item and has a red confirm button. */
export function ConfirmModal({
  open,
  title,
  itemName,
  description,
  confirmText = 'Confirm',
  danger = true,
  withReason = false,
  reasonPlaceholder = 'Optional: tell the user why (included in their notification)',
  loading,
  onConfirm,
  onCancel,
  children,
}: Props) {
  const [reason, setReason] = useState('');
  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      destroyOnClose
      width={460}
      title={
        <span className="flex items-center gap-2">
          <ExclamationCircleFilled style={{ color: danger ? 'var(--danger)' : 'var(--warning)' }} />
          {title}
        </span>
      }
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>,
        <Button
          key="ok"
          type="primary"
          danger={danger}
          loading={loading}
          onClick={() => onConfirm(reason.trim() || undefined)}
        >
          {confirmText}
        </Button>,
      ]}
    >
      <div className="space-y-3 pt-1">
        {itemName && (
          <p className="m-0 text-muted">
            <span className="font-semibold text-text">{itemName}</span>
          </p>
        )}
        {description && <div className="text-[14px] text-muted">{description}</div>}
        {children}
        {withReason && (
          <div>
            <label htmlFor="confirm-reason" className="caption mb-1 block">
              Reason (optional)
            </label>
            <Input.TextArea
              id="confirm-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              autoSize={{ minRows: 3, maxRows: 6 }}
              maxLength={500}
              showCount
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
