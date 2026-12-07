import { useMemo } from 'react';
import { App, Button, Form, Input } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { Navigate, useNavigate } from 'react-router-dom';
import { useResetPasswordMutation } from '@/api/authApi';
import { AuthCard } from '@/layouts/AuthLayout';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';
import { clearResetFlow, readResetFlow } from './resetFlow';

interface Values {
  newPassword: string;
  confirmPassword: string;
}

export default function ResetPasswordPage() {
  const flow = useMemo(readResetFlow, []);
  const [form] = Form.useForm<Values>();
  const [reset, { isLoading }] = useResetPasswordMutation();
  const navigate = useNavigate();
  const { message } = App.useApp();

  if (!flow.token) return <Navigate to="/forgot-password" replace />;

  const onFinish = async (values: Values) => {
    try {
      await reset({ token: flow.token!, ...values }).unwrap();
      clearResetFlow();
      message.success('Password updated. Sign in with your new password.');
      navigate('/login', { replace: true });
    } catch (err) {
      applyFormErrors(form, err);
      message.error(getErrorMessage(err));
    }
  };

  return (
    <AuthCard title="Set a new password" subtitle="Choose a strong password with at least 8 characters.">
      <Form form={form} layout="vertical" requiredMark={false} onFinish={onFinish}>
        <Form.Item
          name="newPassword"
          label="New password"
          rules={[
            { required: true, message: 'Please enter a new password' },
            { min: 8, message: 'Use at least 8 characters' },
          ]}
          hasFeedback
        >
          <Input.Password prefix={<LockOutlined />} placeholder="New password" autoComplete="new-password" autoFocus />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="Confirm password"
          dependencies={['newPassword']}
          hasFeedback
          rules={[
            { required: true, message: 'Please confirm your password' },
            ({ getFieldValue }) => ({
              validator: (_, v) =>
                !v || getFieldValue('newPassword') === v
                  ? Promise.resolve()
                  : Promise.reject(new Error('Passwords do not match')),
            }),
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Repeat password" autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={isLoading} className="mt-2">
          Update password
        </Button>
      </Form>
    </AuthCard>
  );
}
