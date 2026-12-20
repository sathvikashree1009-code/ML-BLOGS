import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function VerifyOtp() {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp, resendOtp } = useAuth();
  const state = location.state || {};

  const [email, setEmail] = useState(state.email || params.get('email') || '');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState(state.devOtp || '');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState(
    state.notice === 'unverified'
      ? "Your account isn't verified yet. Enter the 6-digit code we emailed you, or request a new code."
      : state.emailSent
        ? state.message || 'We sent a 6-digit verification code to your email. It expires in 5 minutes.'
        : ''
  );
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(state.emailSent || state.devOtp ? 60 : 0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) return setErr('Please enter the email address you registered with.');
    if (!/^\d{6}$/.test(otp)) return setErr('Please enter the 6-digit verification code.');

    setLoading(true);
    try {
      const data = await verifyOtp(cleanEmail, otp);
      if (data.token && data.user) {
        navigate('/', { replace: true });
        return;
      }
      if (data.alreadyVerified) {
        navigate('/login', { state: { message: data.message || 'Email already verified. Please log in.' }, replace: true });
      }
    } catch (error) {
      const data = error.response?.data;
      setErr(data?.message || (error.response ? 'Verification failed. Please try again.' : 'Cannot reach the server. Please check your connection.'));
      if (['OTP_EXPIRED', 'OTP_LOCKED', 'OTP_MISSING'].includes(data?.code)) setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setErr('');
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) return setErr('Please enter the email address you registered with.');
    setResending(true);
    try {
      const data = await resendOtp(cleanEmail);
      setInfo(data.message || 'A new verification code has been sent.');
      if (data.devOtp) setDevOtp(data.devOtp);
      setOtp('');
      setCooldown(data.retryAfter || 60);
    } catch (error) {
      const data = error.response?.data;
      setErr(data?.message || 'Could not resend the code. Please try again.');
      if (data?.retryAfter) setCooldown(data.retryAfter);
      if (data?.code === 'ALREADY_VERIFIED') {
        navigate('/login', { state: { message: data.message } });
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle={
        email
          ? `Enter the 6-digit code sent to ${email}.`
          : 'Enter your email and the 6-digit code we sent you.'
      }
      footer={
        <>
          Already verified? <Link to="/login" className="link">Back to login</Link>
          <span className="mx-2 text-gray-300 dark:text-gray-600">·</span>
          <Link to="/register" className="link">Use another email</Link>
        </>
      }
    >
      {info && !err && <div className="alert-info mb-5">{info}</div>}
      {devOtp && (
        <div className="alert-warn mb-5">
          <p className="font-semibold">Development mode — email service not configured</p>
          <p className="mt-1 text-xs leading-relaxed">
            No email provider is configured on the server, so here is the code directly. Add a provider
            (RESEND_API_KEY, BREVO_API_KEY or SMTP_*) to receive real emails.
          </p>
          <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-yellow-400/70 bg-white/70 px-4 py-2.5 dark:bg-gray-900/50">
            <span className="font-mono text-2xl font-bold tracking-[0.35em] text-wine-800 dark:text-blush-200">{devOtp}</span>
            <button
              type="button"
              onClick={() => setOtp(devOtp)}
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-wine-700 hover:bg-yellow-100 dark:text-blush-200 dark:hover:bg-yellow-900/40"
            >
              Fill code
            </button>
          </div>
        </div>
      )}
      {err && <div className="alert-error mb-5" role="alert">{err}</div>}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="otp-email" className="label">Email address</label>
          <input
            id="otp-email"
            type="email"
            className="input"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="otp-code" className="label">6-digit verification code</label>
          <input
            id="otp-code"
            className="otp-input"
            placeholder="000000"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            aria-describedby="otp-hint"
            required
          />
          <p id="otp-hint" className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            The code expires after 5 minutes. Never share it with anyone.
          </p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Verifying...
            </>
          ) : 'Verify email'}
        </button>

        <button
          type="button"
          onClick={resend}
          disabled={resending || cooldown > 0}
          className="btn-outline w-full"
        >
          {resending ? 'Sending new code...' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
        </button>
        <p className="text-center text-xs text-gray-500 dark:text-gray-400">
          You can request a new code once every 60 seconds.
        </p>
      </form>
    </AuthShell>
  );
}
