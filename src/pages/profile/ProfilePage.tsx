import { useEffect, useMemo, useState } from 'react';
import { App, Button, Form, Input, Skeleton, Tabs, Upload } from 'antd';
import { CameraOutlined, LockOutlined, MailOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { useChangePasswordMutation, useGetProfileQuery, useUpdateProfileMutation } from '@/api/authApi';
import { ErrorState } from '@/components/ErrorState';
import { StatusBadge } from '@/components/StatusBadge';
import { UserAvatar } from '@/components/UserCell';
import { useAppDispatch } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';
import { formatDate } from '@/utils/format';

function ProfileForm() {
  const [form] = Form.useForm<{ name: string; contact?: string }>();
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const { data: profile, isLoading, isError, error, refetch } = useGetProfileQuery();
  const [update, { isLoading: saving }] = useUpdateProfileMutation();
  const [file, setFile] = useState<File | null>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  useEffect(() => {
    if (profile) form.setFieldsValue({ name: profile.name, contact: profile.contact ?? '' });
  }, [profile, form]);

  if (isLoading) return <Skeleton avatar={{ size: 96 }} active paragraph={{ rows: 5 }} />;
  if (isError || !profile) return <ErrorState error={error} onRetry={refetch} />;

  const onFinish = async (v: { name: string; contact?: string }) => {
    const fd = new FormData();
    if (file) fd.append('image', file);
    fd.append('data', JSON.stringify({ name: v.name.trim(), contact: v.contact?.trim() ?? '' }));
    try {
      const updated = await update(fd).unwrap();
      dispatch(setUser(updated));
      setFile(null);
      message.success('Profile updated');
    } catch (err) {
      applyFormErrors(form, err);
      message.error(getErrorMessage(err));
    }
  };

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      <div className="flex flex-col items-center gap-3 lg:w-56">
        <div className="relative">
          {preview ? (
            <img src={preview} alt="New avatar preview" className="h-28 w-28 rounded-full object-cover" />
          ) : (
            <UserAvatar src={profile.image} name={profile.name} size={112} />
          )}
          <Upload
            accept="image/*"
            showUploadList={false}
            beforeUpload={(f) => {
              if (!f.type.startsWith('image/')) {
                message.error('Please choose an image');
                return Upload.LIST_IGNORE;
              }
              if (f.size > 5 * 1024 * 1024) {
                message.error('Image must be under 5MB');
                return Upload.LIST_IGNORE;
              }
              setFile(f);
              return false;
            }}
          >
            <Button
              shape="circle"
              type="primary"
              icon={<CameraOutlined />}
              aria-label="Change photo"
              className="!absolute bottom-0 right-0 !h-9 !w-9 !min-w-0"
            />
          </Upload>
        </div>
        {file && (
          <Button type="link" size="small" onClick={() => setFile(null)}>
            Undo photo change
          </Button>
        )}
        <div className="text-center">
          <p className="m-0 font-semibold text-text">{profile.name}</p>
          <p className="m-0 text-[12px] text-muted">{profile.role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'}</p>
          <div className="mt-2">
            <StatusBadge status={profile.status} />
          </div>
          <p className="caption m-0 mt-2">Member since {formatDate(profile.createdAt)}</p>
        </div>
      </div>
      <Form form={form} layout="vertical" requiredMark={false} onFinish={onFinish} className="max-w-xl flex-1">
        <Form.Item
          name="name"
          label="Full name"
          rules={[{ required: true, whitespace: true, message: 'Name is required' }, { max: 80 }]}
        >
          <Input prefix={<UserOutlined />} />
        </Form.Item>
        <Form.Item label="Email" extra="Email can't be changed here.">
          <Input prefix={<MailOutlined />} value={profile.email} disabled />
        </Form.Item>
        <Form.Item
          name="contact"
          label="Contact"
          rules={[{ pattern: /^[+\d\s()-]{0,20}$/, message: 'Enter a valid phone number' }]}
        >
          <Input prefix={<PhoneOutlined />} placeholder="+1 555 000 0000" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={saving}>
          Save changes
        </Button>
      </Form>
    </div>
  );
}

function PasswordForm() {
  const [form] = Form.useForm<{ currentPassword: string; newPassword: string; confirmPassword: string }>();
  const { message } = App.useApp();
  const [change, { isLoading }] = useChangePasswordMutation();

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      className="max-w-md"
      onFinish={async (v) => {
        try {
          await change(v).unwrap();
          message.success('Password changed');
          form.resetFields();
        } catch (err) {
          applyFormErrors(form, err);
          message.error(getErrorMessage(err));
        }
      }}
    >
      <Form.Item
        name="currentPassword"
        label="Current password"
        rules={[{ required: true, message: 'Enter your current password' }]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Form.Item
        name="newPassword"
        label="New password"
        hasFeedback
        dependencies={['currentPassword']}
        rules={[
          { required: true, message: 'Enter a new password' },
          { min: 8, message: 'At least 8 characters' },
          ({ getFieldValue }) => ({
            validator: (_, v) =>
              !v || v !== getFieldValue('currentPassword')
                ? Promise.resolve()
                : Promise.reject(new Error('New password must be different')),
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirmPassword"
        label="Confirm new password"
        hasFeedback
        dependencies={['newPassword']}
        rules={[
          { required: true, message: 'Confirm your new password' },
          ({ getFieldValue }) => ({
            validator: (_, v) =>
              !v || v === getFieldValue('newPassword')
                ? Promise.resolve()
                : Promise.reject(new Error('Passwords do not match')),
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={isLoading}>
        Update password
      </Button>
    </Form>
  );
}

export default function ProfilePage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'password' ? 'password' : 'profile';
  return (
    <section className="seluna-card">
      <Tabs
        activeKey={tab}
        onChange={(k) => setParams(k === 'profile' ? {} : { tab: k }, { replace: true })}
        items={[
          { key: 'profile', label: 'Profile', children: <ProfileForm /> },
          { key: 'password', label: 'Change password', children: <PasswordForm /> },
        ]}
      />
    </section>
  );
}
