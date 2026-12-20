import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import AuthShell from '../components/AuthShell';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setDevResetUrl('');
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return setErr('Please enter a valid email address.');
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: cleanEmail });
      setMsg(data.message || 'If an account with that email exists, a password reset link has been sent.');
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
      setEmail('');
    } catch (error) {
      const data = error.response?.data;
      setErr(data?.message || (error.response ? 'Something went wrong. Please try again.' : 'Cannot reach the server. Please check your connection.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot password?"
      subtitle="Enter your registered email and we'll send you a secure link to reset your password."
      footer={
        <>
          Remembered it? <Link to="/login" className="link">Back to login</Link>
        </>
      }
    >
      {msg && (
        <div className="alert-success mb-5" role="status">
          <p className="font-semibold">Check your inbox</p>
          <p className="mt-1 text-sm">{msg}</p>
        </div>
      )}
      {devResetUrl && (
        <div className="alert-warn mb-5">
          <p className="font-semibold">Development mode — email service not configured</p>
          <p className="mt-1 text-xs leading-relaxed">
            Use this reset link directly (valid for 15 minutes, single use):
          </p>
          <a
            href={devResetUrl.replace(/^https?:\/\/[^/]+/, '')}
            className="mt-2 inline-block break-all text-xs font-semibold text-wine-800 underline dark:text-blush-200"
          >
            {devResetUrl.replace(/^https?:\/\/[^/]+/, '')}
          </a>
        </div>
      )}
      {err && <div className="alert-error mb-5" role="alert">{err}</div>}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="forgot-email" className="label">Email address</label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="input"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Sending...
            </>
          ) : 'Send reset link'}
        </button>
        <p className="text-center text-xs leading-relaxed text-gray-500 dark:text-gray-400">
          For your security, we always show the same message whether or not an account exists. Reset links expire in 15 minutes and work only once.
        </p>
      </form>
    </AuthShell>
  );
}
