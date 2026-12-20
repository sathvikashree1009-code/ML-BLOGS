import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../api';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (password.length < 6) return setErr('Password must be at least 6 characters long.');
    if (password !== confirmPassword) return setErr('Passwords do not match.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password, confirmPassword });
      setDone(true);
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      const data = error.response?.data;
      setErr(data?.message || (error.response ? 'Password reset failed. Please request a new link.' : 'Cannot reach the server. Please check your connection.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password you haven't used before. Your reset link works only once."
      footer={
        <>
          <Link to="/login" className="link">Back to login</Link>
          <span className="mx-2 text-gray-300 dark:text-gray-600">·</span>
          <Link to="/forgot-password" className="link">Request a new link</Link>
        </>
      }
    >
      {!token && (
        <div className="alert-error mb-5" role="alert">
          <p className="font-semibold">Reset link is missing its token</p>
          <p className="mt-1">
            Please open the full link from your email, or{' '}
            <Link to="/forgot-password" className="font-semibold underline">request a new reset link</Link>.
          </p>
        </div>
      )}

      {done ? (
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-kelly-100 text-kelly-700 dark:bg-kelly-950 dark:text-kelly-300">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-7 w-7" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
            </svg>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-charcoal dark:text-ivory">Password reset successfully</h2>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              Your password has been updated and the reset link is no longer valid.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login', { state: { message: 'Password reset successfully. Please log in with your new password.' } })}
            className="btn-primary w-full !py-3"
          >
            Continue to login
          </button>
        </div>
      ) : (
        <>
          {err && <div className="alert-error mb-5" role="alert">{err}</div>}
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="reset-password" className="label">New password</label>
              <PasswordInput
                id="reset-password"
                placeholder="At least 6 characters"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="reset-confirm" className="label">Confirm new password</label>
              <PasswordInput
                id="reset-confirm"
                placeholder="Repeat new password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading || !token} className="btn-primary w-full !py-3">
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Resetting...
                </>
              ) : 'Reset password'}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
