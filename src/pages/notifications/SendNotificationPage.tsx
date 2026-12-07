import { useState } from 'react';
import { App, Button, Form, Input, Segmented, Tooltip, type TableProps } from 'antd';
import { DeleteOutlined, SearchOutlined, SendOutlined } from '@ant-design/icons';
import { useDeleteBroadcastMutation, useGetBroadcastsQuery, useSendBroadcastMutation } from '@/api/notificationsApi';
import type { Audience, Broadcast, BroadcastInput } from '@/api/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { DataView, MobileCard } from '@/components/DataView';
import { ErrorState } from '@/components/ErrorState';
import { MoonIcon } from '@/components/Logo';
import { UserCell } from '@/components/UserCell';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';
import { formatDateTime, formatNumber, fromNow } from '@/utils/format';
import { UserMultiSelect } from './UserMultiSelect';

const AUDIENCE_LABEL: Record<Audience, string> = {
  all: 'All users',
  subscribers: 'Subscribers',
  non_subscribers: 'Non-subscribers',
  specific: 'Specific users',
};

const TITLE_MAX = 120;
const MESSAGE_MAX = 1000;

/** Phone-style preview of the push card in app styling. */
function PhonePreview({ title, message }: { title?: string; message?: string }) {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return (
    <div className="mx-auto w-full max-w-[320px]" aria-label="Push notification preview">
      <div
        className="relative overflow-hidden rounded-[44px] p-3"
        style={{
          background: 'linear-gradient(160deg, #3A2C22, #120D0A)',
          boxShadow: '0 0 0 2px #4A392C, 0 30px 80px -30px rgba(201,162,126,.35)',
        }}
      >
        <div
          className="relative h-[560px] overflow-hidden rounded-[34px]"
          style={{ background: 'radial-gradient(120% 80% at 50% 0%, #2A1E16 0%, #120D0A 55%, #0B0807 100%)' }}
        >
          <div className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
          <div className="pt-16 text-center">
            <p className="m-0 text-[13px] text-muted">
              {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <p className="m-0 text-[56px] font-semibold leading-tight text-text">{time.replace(/\s?[AP]M/, '')}</p>
          </div>
          <div
            className="mx-3 mt-6 rounded-[20px] border border-border p-3 backdrop-blur"
            style={{ background: 'rgba(31,23,18,.86)' }}
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-surface-3">
                <MoonIcon size={14} />
              </span>
              <span className="wordmark text-[11px]">SELUNA</span>
              <span className="ml-auto text-[11px] text-subtle">now</span>
            </div>
            <p className="m-0 mt-2 break-words text-[14px] font-semibold text-text">
              {title?.trim() || 'Notification title'}
            </p>
            <p className="m-0 mt-0.5 line-clamp-4 whitespace-pre-line break-words text-[13px] text-muted">
              {message?.trim() || 'Your message will appear here. Keep it short, warm and clear.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SendNotificationPage() {
  const [form] = Form.useForm<BroadcastInput>();
  const { message: toast } = App.useApp();
  const title = Form.useWatch('title', form);
  const body = Form.useWatch('message', form);
  const audience = (Form.useWatch('audience', form) ?? 'all') as Audience;
  const [send, { isLoading: sending }] = useSendBroadcastMutation();
  const [confirmSend, setConfirmSend] = useState<BroadcastInput | null>(null);

  const url = useUrlState();
  const search = useUrlSearch(url);
  const history = useGetBroadcastsQuery({ page: url.page, limit: url.limit, searchTerm: search.term });
  const [toDelete, setToDelete] = useState<Broadcast | null>(null);
  const [deleteBroadcast, { isLoading: deleting }] = useDeleteBroadcastMutation();

  const doSend = async () => {
    if (!confirmSend) return;
    try {
      const res = await send(confirmSend).unwrap();
      toast.success(`Sent to ${formatNumber(res.recipients_count)} ${res.recipients_count === 1 ? 'user' : 'users'}`);
      form.resetFields();
      setConfirmSend(null);
    } catch (err) {
      setConfirmSend(null);
      applyFormErrors(form, err);
      toast.error(getErrorMessage(err));
    }
  };

  const onFinish = (v: BroadcastInput) => {
    setConfirmSend({
      title: v.title.trim(),
      message: v.message.trim(),
      audience: v.audience,
      userIds: v.audience === 'specific' ? v.userIds : undefined,
    });
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteBroadcast(toDelete._id).unwrap();
      toast.success('Broadcast deleted and removed from inboxes');
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns: TableProps<Broadcast>['columns'] = [
    {
      title: 'Title',
      key: 'title',
      render: (_, b) => (
        <div className="max-w-[360px]">
          <p className="m-0 truncate font-semibold">{b.title}</p>
          <p className="m-0 truncate text-[12px] text-muted">{b.message}</p>
        </div>
      ),
    },
    {
      title: 'Audience',
      dataIndex: 'audience',
      render: (a: Audience) => <span className="chip">{AUDIENCE_LABEL[a] ?? a}</span>,
    },
    { title: 'Recipients', dataIndex: 'recipients_count', align: 'right', render: (n) => formatNumber(n) },
    { title: 'Sent by', key: 'by', width: 220, render: (_, b) => <UserCell user={b.sent_by} size={30} /> },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      render: (d) => (
        <Tooltip title={formatDateTime(d)}>
          <span>{fromNow(d)}</span>
        </Tooltip>
      ),
    },
    {
      title: '',
      key: 'del',
      width: 64,
      fixed: 'right',
      render: (_, b) => (
        <Tooltip title="Delete">
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            aria-label={`Delete broadcast ${b.title}`}
            onClick={() => setToDelete(b)}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <section className="seluna-card xl:col-span-3" aria-label="Compose notification">
          <h2 className="section-title">Compose push notification</h2>
          <p className="caption m-0 mb-5 mt-1">Delivered as a push and saved to each recipient&apos;s in-app inbox.</p>
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            initialValues={{ audience: 'all', userIds: [] }}
            onFinish={onFinish}
          >
            <Form.Item
              name="title"
              label="Title"
              rules={[
                { required: true, whitespace: true, message: 'Please add a title' },
                { max: TITLE_MAX, message: `Up to ${TITLE_MAX} characters` },
              ]}
            >
              <Input placeholder="New retreats just dropped ✨" maxLength={TITLE_MAX} showCount />
            </Form.Item>
            <Form.Item
              name="message"
              label="Message"
              rules={[
                { required: true, whitespace: true, message: 'Please write a message' },
                { max: MESSAGE_MAX, message: `Up to ${MESSAGE_MAX} characters` },
              ]}
            >
              <Input.TextArea
                placeholder="Tell members what's new…"
                autoSize={{ minRows: 4, maxRows: 10 }}
                maxLength={MESSAGE_MAX}
                showCount
              />
            </Form.Item>
            <Form.Item name="audience" label="Audience">
              <Segmented
                block
                options={(Object.keys(AUDIENCE_LABEL) as Audience[]).map((a) => ({
                  value: a,
                  label: AUDIENCE_LABEL[a],
                }))}
                className="[&_.ant-segmented-item-label]:!px-2 [&_.ant-segmented-item-label]:text-[13px]"
              />
            </Form.Item>
            {audience === 'specific' && (
              <Form.Item
                name="userIds"
                label="Recipients"
                rules={[{ type: 'array', min: 1, required: true, message: 'Choose at least one user' }]}
              >
                <UserMultiSelect />
              </Form.Item>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => form.resetFields()}>Clear</Button>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>
                Send notification
              </Button>
            </div>
          </Form>
        </section>
        <section className="seluna-card flex flex-col items-center justify-center xl:col-span-2" aria-label="Preview">
          <p className="caption m-0 mb-4 self-start uppercase tracking-wider">Live preview</p>
          <PhonePreview title={title} message={body} />
        </section>
      </div>

      <section aria-label="Sent history" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="section-title">Sent history</h2>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search broadcasts"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="sm:max-w-xs"
            aria-label="Search broadcasts"
          />
        </div>
        {history.isError ? (
          <div className="seluna-card">
            <ErrorState error={history.error} onRetry={history.refetch} />
          </div>
        ) : (
          <DataView<Broadcast>
            columns={columns}
            data={history.data?.data}
            pagination={history.data?.pagination}
            page={url.page}
            limit={url.limit}
            onPageChange={(page, limit) => url.set({ page, limit }, { resetPage: false })}
            isLoading={history.isLoading}
            isFetching={history.isFetching}
            scrollX={1000}
            emptyTitle={search.term ? 'No broadcasts match' : 'No broadcasts yet'}
            emptyDescription={search.term ? 'Try another search.' : 'Notifications you send will be listed here.'}
            renderCard={(b) => (
              <MobileCard>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="m-0 font-semibold text-text">{b.title}</p>
                    <p className="m-0 mt-1 line-clamp-2 text-[13px] text-muted">{b.message}</p>
                  </div>
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label={`Delete broadcast ${b.title}`}
                    onClick={() => setToDelete(b)}
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                  <span className="chip">{AUDIENCE_LABEL[b.audience] ?? b.audience}</span>
                  <span>{formatNumber(b.recipients_count)} recipients</span>
                  <span className="ml-auto">{fromNow(b.createdAt)}</span>
                </div>
              </MobileCard>
            )}
          />
        )}
      </section>

      <ConfirmModal
        open={!!confirmSend}
        danger={false}
        title="Send notification?"
        itemName={confirmSend?.title}
        description={
          confirmSend &&
          (confirmSend.audience === 'specific'
            ? `This will be sent to ${confirmSend.userIds?.length ?? 0} selected ${confirmSend.userIds?.length === 1 ? 'user' : 'users'}.`
            : `This will be sent to ${AUDIENCE_LABEL[confirmSend.audience].toLowerCase()}. Push notifications can't be unsent from devices.`)
        }
        confirmText="Send now"
        loading={sending}
        onConfirm={doSend}
        onCancel={() => setConfirmSend(null)}
      />
      <ConfirmModal
        open={!!toDelete}
        title="Delete broadcast"
        itemName={toDelete?.title}
        description={`It will be removed from ${formatNumber(toDelete?.recipients_count)} users' inboxes. Push notifications already delivered stay on devices.`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
