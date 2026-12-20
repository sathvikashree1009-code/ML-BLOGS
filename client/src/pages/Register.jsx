import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [err, setErr] = useState('');
  const [errCode, setErrCode] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (err) { setErr(''); setErrCode(''); }
  };

  const validate = () => {
    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const username = form.username.trim().toLowerCase();
    if (fullName.length < 2) return 'Please enter your full name.';
    if (fullName.length > 80) return 'Full name must be 80 characters or fewer.';
    if (!EMAIL_RE.test(email)) return 'Please enter a valid email address.';
    if (!USERNAME_RE.test(username)) {
      return 'Username must be 3–20 characters and can only contain letters, numbers and underscores.';
    }
    if (form.password.length < 6) return 'Password must be at least 6 characters long.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return '';
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setErrCode('');
    const validationError = validate();
    if (validationError) return setErr(validationError);

    setLoading(true);
    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      username: form.username.trim().toLowerCase(),
      password: form.password,
      confirmPassword: form.confirmPassword,
    };
    try {
      const data = await register(payload);
      navigate(`/verify-otp?email=${encodeURIComponent(data.email || payload.email)}`, {
        state: {
          email: data.email || payload.email,
          devOtp: data.devOtp || '',
          emailSent: Boolean(data.emailSent),
          message: data.message || '',
        },
      });
    } catch (error) {
      const data = error.response?.data;
      setErrCode(data?.code || '');
      setErr(data?.message || (error.response ? 'Registration failed. Please try again.' : 'Cannot reach the server. Please check your connection and try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      wide
      title="Create your account"
      subtitle="Join a community of developers and hackers. We'll email you a 6-digit code to verify your address."
      footer={
        <>
          Already have an account? <Link to="/login" className="link">Login</Link>
        </>
      }
    >
      {err && (
        <div className="alert-error mb-5" role="alert">
          <p>{err}</p>
          {errCode === 'EMAIL_EXISTS' && (
            <p className="mt-2">
              <Link
                to={`/verify-otp?email=${encodeURIComponent(form.email.trim().toLowerCase())}`}
                state={{ email: form.email.trim().toLowerCase(), notice: 'unverified' }}
                className="font-semibold underline"
              >
                Verify this email instead →
              </Link>
            </p>
          )}
        </div>
      )}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="reg-fullname" className="label">Full name</label>
          <input
            id="reg-fullname"
            className="input"
            placeholder="e.g. Aditi Sharma"
            autoComplete="name"
            value={form.fullName}
            onChange={set('fullName')}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-email" className="label">Email address</label>
            <input
              id="reg-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              required
            />
          </div>
          <div>
            <label htmlFor="reg-username" className="label">Username</label>
            <input
              id="reg-username"
              className="input"
              placeholder="dev_hacker"
              autoComplete="username"
              value={form.username}
              onChange={set('username')}
              maxLength={20}
              required
            />
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">3–20 chars · letters, numbers, _</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="label">Password</label>
            <PasswordInput
              id="reg-password"
              placeholder="Min. 6 characters"
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
              required
            />
          </div>
          <div>
            <label htmlFor="reg-confirm" className="label">Confirm password</label>
            <PasswordInput
              id="reg-confirm"
              placeholder="Repeat password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={set('confirmPassword')}
              required
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Creating account...
            </>
          ) : 'Create account & send code'}
        </button>

        <p className="text-center text-xs leading-relaxed text-gray-500 dark:text-gray-400">
          Your password is stored securely using bcrypt. Your account is activated only after email verification.
        </p>
      </form>
    </AuthShell>
  );
}
