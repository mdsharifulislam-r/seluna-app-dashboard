import { App, Button, Pagination, Skeleton } from 'antd';
import { CheckOutlined, ReloadOutlined } from '@ant-design/icons';
import { useGetNotificationsQuery, useMarkAllNotificationsReadMutation } from '@/api/notificationsApi';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { useUrlState } from '@/hooks/useUrlState';
import { NotificationItem, useOpenNotification } from '@/layouts/NotificationBell';
import { useAppSelector } from '@/store/hooks';
import { getErrorMessage } from '@/utils/errors';

export default function NotificationsPage() {
  const url = useUrlState({ limit: 20 });
  const { message } = App.useApp();
  const unread = useAppSelector((s) => s.notification.unreadCount);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetNotificationsQuery({
    page: url.page,
    limit: url.limit,
  });
  const [markAll, { isLoading: marking }] = useMarkAllNotificationsReadMutation();
  const openNotification = useOpenNotification();

  return (
    <div>
      <PageHeader
        title="Your notifications"
        subtitle={unread ? `${unread} unread` : 'You are all caught up'}
        actions={
          <>
            <Button
              icon={<ReloadOutlined />}
              onClick={refetch}
              loading={isFetching && !isLoading}
              aria-label="Refresh notifications"
            >
              Refresh
            </Button>
            <Button
              icon={<CheckOutlined />}
              disabled={!unread}
              loading={marking}
              onClick={async () => {
                try {
                  await markAll().unwrap();
                  message.success('All notifications marked as read');
                } catch (e) {
                  message.error(getErrorMessage(e));
                }
              }}
            >
              Mark all as read
            </Button>
          </>
        }
      />
      <section className="seluna-card overflow-hidden !p-0">
        {isLoading ? (
          <div className="p-6">
            <Skeleton active paragraph={{ rows: 8 }} />
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data?.data.length ? (
          <EmptyState
            title="No notifications yet"
            description="New trips, subscriptions and other activity will appear here."
          />
        ) : (
          <div className={isFetching ? 'opacity-60 transition-opacity' : ''}>
            {data.data.map((n) => (
              <NotificationItem key={n._id} n={n} onOpen={openNotification} />
            ))}
          </div>
        )}
      </section>
      {(data?.pagination.total ?? 0) > url.limit && (
        <div className="mt-4 flex justify-center">
          <Pagination
            current={url.page}
            pageSize={url.limit}
            total={data?.pagination.total}
            showSizeChanger={false}
            onChange={(page) => url.set({ page }, { resetPage: false })}
          />
        </div>
      )}
    </div>
  );
}
