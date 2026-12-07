import { useState } from 'react';
import { App, Button, Form, Input, Modal, Tooltip, type TableProps } from 'antd';
import {
  DeleteOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useCreateAdminMutation, useDeleteAdminMutation, useGetAdminsQuery } from '@/api/adminsApi';
import type { AdminAccount } from '@/api/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import { DataView, MobileCard } from '@/components/DataView';
import { ErrorState } from '@/components/ErrorState';
import { StatusBadge } from '@/components/StatusBadge';
import { UserCell } from '@/components/UserCell';
import { useUrlSearch, useUrlState } from '@/hooks/useUrlState';
import { useAppSelector } from '@/store/hooks';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';
import { formatDate } from '@/utils/format';

interface NewAdmin {
  name: string;
  email: string;
  password: string;
  contact?: string;
}

function RoleTag({ role }: { role: string }) {
  const sa = role === 'SUPER_ADMIN';
  return (
    <span
      className="status-pill"
      style={
        sa
          ? { color: 'var(--primary-light)', background: 'rgba(201,162,126,.15)' }
          : { color: 'var(--info)', background: 'rgba(143,179,217,.15)' }
      }
    >
      {sa ? 'Super admin' : 'Admin'}
    </span>
  );
}

export default function AdminsPage() {
  const url = useUrlState();
  const search = useUrlSearch(url);
  const { message } = App.useApp();
  const me = useAppSelector((s) => s.auth.user);
  const [form] = Form.useForm<NewAdmin>();
  const [createOpen, setCreateOpen] = useState(false);
  const [toDelete, setToDelete] = useState<AdminAccount | null>(null);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetAdminsQuery({
    page: url.page,
    limit: url.limit,
    searchTerm: search.term,
  });
  const [createAdmin, { isLoading: creating }] = useCreateAdminMutation();
  const [deleteAdmin, { isLoading: deleting }] = useDeleteAdminMutation();

  const canDelete = (a: AdminAccount) => a.role === 'ADMIN' && a._id !== me?._id;

  const onCreate = async (v: NewAdmin) => {
    try {
      await createAdmin({
        name: v.name.trim(),
        email: v.email.trim().toLowerCase(),
        password: v.password,
        contact: v.contact?.trim() || undefined,
      }).unwrap();
      message.success(`${v.name} can now sign in as an admin`);
      setCreateOpen(false);
      form.resetFields();
    } catch (err) {
      applyFormErrors(form, err);
      message.error(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteAdmin(toDelete._id).unwrap();
      message.success(`${toDelete.name} was removed`);
      setToDelete(null);
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  const deleteBtn = (a: AdminAccount) => (
    <Tooltip
      title={
        canDelete(a) ? 'Delete' : a._id === me?._id ? "You can't delete yourself" : 'Super admins cannot be deleted'
      }
    >
      <Button
        type="text"
        danger
        icon={<DeleteOutlined />}
        disabled={!canDelete(a)}
        aria-label={`Delete ${a.name}`}
        onClick={() => setToDelete(a)}
      />
    </Tooltip>
  );

  const columns: TableProps<AdminAccount>['columns'] = [
    {
      title: 'Admin',
      key: 'admin',
      width: 280,
      render: (_, a) => (
        <div className="flex items-center gap-2">
          <UserCell user={a} />
          {a._id === me?._id && <span className="chip !text-[11px]">You</span>}
        </div>
      ),
    },
    { title: 'Role', dataIndex: 'role', render: (r) => <RoleTag role={r} /> },
    { title: 'Contact', dataIndex: 'contact', render: (c) => c || '—' },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusBadge status={s ?? 'active'} /> },
    { title: 'Added', dataIndex: 'createdAt', render: (d) => formatDate(d) },
    { title: '', key: 'actions', width: 64, fixed: 'right', render: (_, a) => deleteBtn(a) },
  ];

  return (
    <div className="space-y-4">
      <div className="seluna-card !p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search admins by name or email"
            value={search.value}
            onChange={(e) => search.setValue(e.target.value)}
            className="sm:max-w-sm"
            aria-label="Search admins"
          />
          <Button type="primary" icon={<PlusOutlined />} className="sm:ml-auto" onClick={() => setCreateOpen(true)}>
            New Admin
          </Button>
        </div>
      </div>

      {isError ? (
        <div className="seluna-card">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <DataView<AdminAccount>
          columns={columns}
          data={data?.data}
          pagination={data?.pagination}
          page={url.page}
          limit={url.limit}
          onPageChange={(page, limit) => url.set({ page, limit }, { resetPage: false })}
          isLoading={isLoading}
          isFetching={isFetching}
          scrollX={900}
          emptyTitle={search.term ? 'No admins match' : 'No admins yet'}
          renderCard={(a) => (
            <MobileCard>
              <div className="flex items-start justify-between gap-2">
                <UserCell user={a} />
                {deleteBtn(a)}
              </div>
              <div className="mt-3 flex items-center gap-2 text-[12px] text-muted">
                <RoleTag role={a.role} />
                <span className="ml-auto">Added {formatDate(a.createdAt)}</span>
              </div>
            </MobileCard>
          )}
        />
      )}

      <Modal
        open={createOpen}
        title="New admin"
        onCancel={() => setCreateOpen(false)}
        destroyOnClose
        footer={[
          <Button key="c" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>,
          <Button key="ok" type="primary" loading={creating} onClick={() => form.submit()}>
            Create admin
          </Button>,
        ]}
      >
        <p className="caption m-0 mb-4">New accounts get the ADMIN role and can sign in right away.</p>
        <Form form={form} layout="vertical" requiredMark="optional" onFinish={onCreate} preserve={false}>
          <Form.Item
            name="name"
            label="Full name"
            rules={[{ required: true, whitespace: true, message: 'Name is required' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Jane Doe" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Enter a valid email' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="jane@seluna.app" autoComplete="off" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Temporary password"
            rules={[
              { required: true, message: 'Password is required' },
              { min: 8, message: 'At least 8 characters' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="At least 8 characters" autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="contact" label="Contact">
            <Input prefix={<PhoneOutlined />} placeholder="+1 555 000 0000" />
          </Form.Item>
        </Form>
      </Modal>

      <ConfirmModal
        open={!!toDelete}
        title="Delete admin"
        itemName={toDelete ? `${toDelete.name} · ${toDelete.email}` : undefined}
        description="They will immediately lose access to the admin panel."
        confirmText="Delete admin"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
