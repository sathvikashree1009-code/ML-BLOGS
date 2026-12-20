import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const notice = location.state?.message;

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    const identifier = form.identifier.trim();
    if (!identifier) return setErr('Please enter your email address or username.');
    if (!form.password) return setErr('Please enter your password.');
    setLoading(true);
    try {
      await login(identifier, form.password, remember);
      navigate('/', { replace: true });
    } catch (error) {
      const data = error.response?.data;
      if (data?.code === 'EMAIL_NOT_VERIFIED') {
        navigate(`/verify-otp?email=${encodeURIComponent(data.email || identifier)}`, {
          state: { email: data.email || identifier, notice: 'unverified' },
        });
        return;
      }
      if (error.response) setErr(data?.message || 'Login failed. Please try again.');
      else setErr('Cannot reach the server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue writing, reading and building with ML Blogs."
      footer={
        <>
          New to ML Blogs?{' '}
          <Link to="/register" className="link">Create an account</Link>
        </>
      }
    >
      {notice && <div className="alert-success mb-5">{notice}</div>}
      {err && <div className="alert-error mb-5" role="alert">{err}</div>}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-identifier" className="label">Email or username</label>
          <input
            id="login-identifier"
            className="input"
            placeholder="you@example.com or username"
            autoComplete="username"
            value={form.identifier}
            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
            required
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="label !mb-0">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-wine-700 hover:underline dark:text-blush-300">
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>

        <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm text-gray-600 dark:text-gray-400">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300"
          />
          Remember me on this device
        </label>

        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Logging in...
            </>
          ) : 'Login'}
        </button>
      </form>
    </AuthShell>
  );
}
