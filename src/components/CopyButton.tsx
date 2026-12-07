import { useState } from 'react';
import { App, Button, Tooltip } from 'antd';
import { CheckOutlined, CopyOutlined } from '@ant-design/icons';

export function CopyButton({ value, label = 'Copy' }: { value?: string; label?: string }) {
  const { message } = App.useApp();
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  const copy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      message.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      message.error('Could not copy to clipboard');
    }
  };
  return (
    <Tooltip title={copied ? 'Copied' : label}>
      <Button
        type="text"
        size="small"
        aria-label={`${label}: ${value}`}
        icon={copied ? <CheckOutlined style={{ color: 'var(--success)' }} /> : <CopyOutlined />}
        onClick={copy}
      />
    </Tooltip>
  );
}
