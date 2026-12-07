import { Button } from 'antd';
import { ReloadOutlined, WarningOutlined } from '@ant-design/icons';
import { getErrorMessage } from '@/utils/errors';

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center" role="alert">
      <WarningOutlined style={{ fontSize: 32, color: 'var(--danger)' }} />
      <p className="mb-1 mt-3 font-semibold text-text">Couldn&apos;t load this</p>
      <p className="m-0 max-w-sm text-[13px] text-muted">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button className="mt-4" icon={<ReloadOutlined />} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
