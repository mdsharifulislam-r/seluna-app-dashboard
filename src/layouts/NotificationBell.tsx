import { useState } from 'react';
import { App, Badge, Button, Dropdown, Skeleton, Tooltip } from 'antd';
import { BellOutlined, CheckOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '@/api/notificationsApi';
import type { AppNotification } from '@/api/types';
import { EmptyState } from '@/components/EmptyState';
import { useAppSelector } from '@/store/hooks';
import { getErrorMessage } from '@/utils/errors';
import { fromNow } from '@/utils/format';
import { notificationTarget } from '@/utils/notificationTarget';

export function NotificationItem({
  n,
  onOpen,
  compact = false,
}: {
  n: AppNotification;
  onOpen: (n: AppNotification) => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(n)}
      className={`flex w-full cursor-pointer items-start gap-3 border-0 border-b border-solid border-border bg-transparent text-left transition-colors last:border-b-0 hover:bg-surface-3 focus-visible:bg-surface-3 ${
        compact ? 'px-4 py-3' : 'px-5 py-4'
      }`}
    >
      <span
        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
        style={{ background: n.isRead ? 'transparent' : 'var(--primary)' }}
        aria-label={n.isRead ? undefined : 'Unread'}
      />
      <span className="min-w-0 flex-1">
        <span className={`block text-[14px] ${n.isRead ? 'font-medium text-muted' : 'font-semibold text-text'}`}>
          {n.title}
        </span>
        <span className={`block text-[13px] text-muted ${compact ? 'line-clamp-2' : ''}`}>{n.message}</span>
        <span className="mt-1 block text-[11px] text-subtle">{fromNow(n.createdAt)}</span>
      </span>
    </button>
  );
}

/** Shared click behaviour: mark read, then navigate to the referenced item. */
export function useOpenNotification() {
  const navigate = useNavigate();
  const [markRead] = useMarkNotificationReadMutation();
  return (n: AppNotification) => {
    if (!n.isRead) markRead(n._id);
    const target = notificationTarget(n);
    if (target) navigate(target);
  };
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const unread = useAppSelector((s) => s.notification.unreadCount);
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { data, isLoading, isError } = useGetNotificationsQuery({ page: 1, limit: 8 });
  const [markAll, { isLoading: markingAll }] = useMarkAllNotificationsReadMutation();
  const openNotification = useOpenNotification();

  const handleMarkAll = async () => {
    try {
      await markAll().unwrap();
    } catch (e) {
      message.error(getErrorMessage(e));
    }
  };

  const panel = (
    <div
      className="w-[min(380px,calc(100vw-32px))] overflow-hidden rounded-[18px] border border-border bg-surface-2"
      style={{ boxShadow: '0 20px 60px -20px rgba(0,0,0,.7)' }}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="font-semibold text-text">Notifications</span>
        <Button
          type="link"
          size="small"
          icon={<CheckOutlined />}
          disabled={!unread}
          loading={markingAll}
          onClick={handleMarkAll}
        >
          Mark all as read
        </Button>
      </div>
      <div className="max-h-[420px] overflow-y-auto">
        {isLoading ? (
          <div className="p-4">
            <Skeleton active paragraph={{ rows: 4 }} />
          </div>
        ) : isError ? (
          <p className="m-0 p-6 text-center text-muted">Couldn&apos;t load notifications.</p>
        ) : !data?.data.length ? (
          <EmptyState title="You're all caught up" description="New activity will show up here." compact />
        ) : (
          data.data.map((n) => (
            <NotificationItem
              key={n._id}
              n={n}
              compact
              onOpen={(x) => {
                setOpen(false);
                openNotification(x);
              }}
            />
          ))
        )}
      </div>
      <div className="border-t border-border p-2">
        <Button
          block
          type="text"
          onClick={() => {
            setOpen(false);
            navigate('/notifications');
          }}
        >
          View all
        </Button>
      </div>
    </div>
  );

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      trigger={['click']}
      placement="bottomRight"
      dropdownRender={() => panel}
    >
      <Tooltip title="Notifications">
        <Button
          type="text"
          shape="circle"
          size="large"
          aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          icon={
            <Badge
              count={unread}
              size="small"
              overflowCount={99}
              color="var(--primary)"
              style={{ color: 'var(--on-primary)', fontWeight: 700, boxShadow: 'none' }}
            >
              <BellOutlined style={{ fontSize: 20, color: 'var(--text)' }} />
            </Badge>
          }
        />
      </Tooltip>
    </Dropdown>
  );
}
