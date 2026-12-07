import { useState } from 'react';
import { Alert, App, Button, Form, Input } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '@/api/authApi';
import { AuthCard } from '@/layouts/AuthLayout';
import { useAppDispatch } from '@/store/hooks';
import { ADMIN_ROLES, setCredentials } from '@/store/slices/authSlice';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';

interface Values {
  email: string;
  password: string;
}

export default function LoginPage() {
  const [form] = Form.useForm<Values>();
  const [login, { isLoading }] = useLoginMutation();
  const [denied, setDenied] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const onFinish = async (values: Values) => {
    setDenied(false);
    try {
      const res = await login({ email: values.email.trim(), password: values.password }).unwrap();
      if (!ADMIN_ROLES.includes(res.role)) {
        setDenied(true);
        message.error('This account has no admin access');
        return;
      }
      dispatch(setCredentials({ token: res.accessToken, role: res.role }));
      message.success('Welcome back');
      navigate(from.startsWith('/login') ? '/' : from, { replace: true });
    } catch (err) {
      applyFormErrors(form, err);
      message.error(getErrorMessage(err));
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to manage the Seluna community.">
      {denied && <Alert className="mb-5" type="error" showIcon message="This account has no admin access" />}
      <Form form={form} layout="vertical" requiredMark={false} onFinish={onFinish} autoComplete="on">
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Please enter your email' },
            { type: 'email', message: 'Enter a valid email address' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="you@seluna.app" autoComplete="email" autoFocus />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: 'Please enter your password' }]}
          className="!mb-2"
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Your password" autoComplete="current-password" />
        </Form.Item>
        <div className="mb-6 flex justify-end">
          <Link to="/forgot-password" className="text-[13px] font-semibold !text-primary hover:!text-primary-light">
            Forgot Password?
          </Link>
        </div>
        <Button type="primary" htmlType="submit" block loading={isLoading}>
          Sign in
        </Button>
      </Form>
    </AuthCard>
  );
}
