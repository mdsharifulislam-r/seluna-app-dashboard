import { useEffect, useMemo, useRef, useState } from 'react';
import { App, Button, Input, type InputRef } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForgetPasswordMutation, useVerifyEmailMutation } from '@/api/authApi';
import { AuthCard } from '@/layouts/AuthLayout';
import { getErrorMessage } from '@/utils/errors';
import { OTP_TTL_SECONDS, readResetFlow, writeResetFlow } from './resetFlow';

const LENGTH = 4;

function secondsLeft(sentAt?: number) {
  if (!sentAt) return 0;
  return Math.max(0, OTP_TTL_SECONDS - Math.floor((Date.now() - sentAt) / 1000));
}

export default function VerifyOtpPage() {
  const flow = useMemo(readResetFlow, []);
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''));
  const [sentAt, setSentAt] = useState(flow.sentAt);
  const [left, setLeft] = useState(secondsLeft(flow.sentAt));
  const [error, setError] = useState<string | null>(null);
  const refs = useRef<(InputRef | null)[]>([]);
  const [verify, { isLoading }] = useVerifyEmailMutation();
  const [resend, { isLoading: resending }] = useForgetPasswordMutation();
  const navigate = useNavigate();
  const { message } = App.useApp();

  useEffect(() => {
    const t = setInterval(() => setLeft(secondsLeft(sentAt)), 1000);
    return () => clearInterval(t);
  }, [sentAt]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  if (!flow.email) return <Navigate to="/forgot-password" replace />;

  const code = digits.join('');
  const mm = String(Math.floor(left / 60)).padStart(1, '0');
  const ss = String(left % 60).padStart(2, '0');

  const setDigit = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '');
    if (clean.length > 1) {
      // Paste of multiple digits
      const next = [...digits];
      clean
        .slice(0, LENGTH - i)
        .split('')
        .forEach((d, k) => (next[i + k] = d));
      setDigits(next);
      refs.current[Math.min(LENGTH - 1, i + clean.length)]?.focus();
      return;
    }
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    setError(null);
    if (clean && i < LENGTH - 1) refs.current[i + 1]?.focus();
  };

  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < LENGTH - 1) refs.current[i + 1]?.focus();
    if (e.key === 'Enter') submit();
  };

  const submit = async () => {
    if (code.length !== LENGTH) {
      setError('Enter the 4-digit code');
      return;
    }
    if (left === 0) {
      setError('This code has expired. Request a new one.');
      return;
    }
    try {
      const token = await verify({ email: flow.email!, oneTimeCode: Number(code) }).unwrap();
      writeResetFlow({ token });
      message.success('Code verified');
      navigate('/reset-password');
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      message.error(msg);
    }
  };

  const onResend = async () => {
    try {
      await resend({ email: flow.email! }).unwrap();
      const now = Date.now();
      writeResetFlow({ sentAt: now });
      setSentAt(now);
      setLeft(OTP_TTL_SECONDS);
      setDigits(Array(LENGTH).fill(''));
      refs.current[0]?.focus();
      message.success('A new code is on its way');
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  return (
    <AuthCard
      title="Check your email"
      subtitle={
        <>
          Enter the 4-digit code we sent to <span className="font-semibold text-text">{flow.email}</span>
        </>
      }
    >
      <div className="flex justify-center gap-3" role="group" aria-label="One-time code">
        {digits.map((d, i) => (
          <Input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={LENGTH}
            aria-label={`Digit ${i + 1}`}
            className="otp-box"
            status={error ? 'error' : undefined}
            onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
      {error && (
        <p className="m-0 mt-3 text-center text-[13px] text-danger" role="alert">
          {error}
        </p>
      )}
      <p className="m-0 mt-5 text-center text-[13px] text-muted" aria-live="polite">
        {left > 0 ? (
          <>
            Code expires in{' '}
            <span className="font-semibold text-primary-light">
              {mm}:{ss}
            </span>
          </>
        ) : (
          'Your code has expired.'
        )}
      </p>
      <Button
        type="primary"
        block
        className="mt-5"
        loading={isLoading}
        onClick={submit}
        disabled={code.length !== LENGTH}
      >
        Verify code
      </Button>
      <div className="mt-4 text-center text-[13px] text-muted">
        Didn&apos;t get it?{' '}
        <Button type="link" size="small" className="!px-1" loading={resending} onClick={onResend}>
          Resend code
        </Button>
      </div>
      <div className="mt-4 text-center">
        <Link to="/forgot-password" className="text-[13px] font-semibold !text-primary">
          <ArrowLeftOutlined /> Use a different email
        </Link>
      </div>
    </AuthCard>
  );
}
