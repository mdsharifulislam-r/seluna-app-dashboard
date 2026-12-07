import { App, Button, Form, Input } from 'antd';
import { ArrowLeftOutlined, MailOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useForgetPasswordMutation } from '@/api/authApi';
import { AuthCard } from '@/layouts/AuthLayout';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';
import { readResetFlow, writeResetFlow } from './resetFlow';

export default function ForgotPasswordPage() {
  const [form] = Form.useForm<{ email: string }>();
  const [forget, { isLoading }] = useForgetPasswordMutation();
  const navigate = useNavigate();
  const { message } = App.useApp();

  const onFinish = async ({ email }: { email: string }) => {
    const clean = email.trim().toLowerCase();
    try {
      await forget({ email: clean }).unwrap();
      writeResetFlow({ email: clean, sentAt: Date.now(), token: undefined });
      message.success('We sent a 4-digit code to your email');
      navigate('/verify-otp');
    } catch (err) {
      applyFormErrors(form, err);
      message.error(getErrorMessage(err));
    }
  };

  return (
    <AuthCard title="Forgot password?" subtitle="Enter your admin email and we'll send you a 4-digit code.">
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
        initialValues={{ email: readResetFlow().email ?? '' }}
      >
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
        <Button type="primary" htmlType="submit" block loading={isLoading} className="mt-2">
          Send code
        </Button>
      </Form>
      <div className="mt-6 text-center">
        <Link to="/login" className="text-[13px] font-semibold !text-primary">
          <ArrowLeftOutlined /> Back to sign in
        </Link>
      </div>
    </AuthCard>
  );
}
