import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/BlogCard';

const EMPTY_FORM = {
  name: '',
  fullName: '',
  username: '',
  bio: '',
  avatar: '',
  contact: '',
  linkedin: '',
  githubUsername: '',
  website: '',
  location: '',
};

const inputCls = 'input';

export default function Profile() {
  const { user, loading, updateUser } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [skill, setSkill] = useState(null);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      fullName: user.fullName || '',
      username: user.username || '',
      bio: user.bio || '',
      avatar: user.avatar || '',
      contact: user.contact || '',
      linkedin: user.linkedin || '',
      githubUsername: user.githubUsername || '',
      website: user.website || '',
      location: user.location || '',
    });
    api.get('/blogs', { params: { author: user.id } }).then((r) => setBlogs(r.data.blogs || [])).catch(() => {});
    api.get('/skill/me').then((r) => setSkill(r.data)).catch(() => {});
  }, [user]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (saved) setSaved(false);
  };

  const completion = useMemo(() => {
    const keys = ['fullName', 'contact', 'location', 'linkedin', 'githubUsername', 'website', 'bio', 'avatar'];
    const filled = keys.filter((k) => String(form[k] || '').trim().length > 0).length;
    return Math.round((filled / keys.length) * 100);
  }, [form]);

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    setSaving(true);
    try {
      const { data } = await api.put('/auth/me', form);
      updateUser(data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100 text-2xl dark:bg-wine-950">
          <span aria-hidden="true">🔐</span>
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-charcoal dark:text-ivory">Please log in</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          Log in to view and complete your developer profile.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/login" className="btn-primary">Login</Link>
          <Link to="/register" className="btn-outline">Create account</Link>
        </div>
      </div>
    );
  }

  const initials = (user.fullName || user.name || 'U').charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Cover header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-wine-800 via-wine-700 to-wine-950 p-6 text-white shadow-lift sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-blush-300/25 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-kelly-500/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-blush-200/70 bg-blush-200 font-display text-3xl font-bold text-wine-900 shadow-wine sm:h-24 sm:w-24">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="h-full w-full object-cover" />
            ) : initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {user.fullName || user.name}
              </h1>
              {user.isVerified === false ? (
                <span className="chip bg-yellow-100 text-yellow-800">Not verified</span>
              ) : (
                <span className="chip bg-kelly-500 text-white">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" className="h-3 w-3" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                  </svg>
                  Verified
                </span>
              )}
              {user.role === 'admin' && <span className="chip bg-blush-300 text-wine-900">Admin</span>}
            </div>
            <p className="mt-1 text-sm text-blush-100/90">
              {user.username ? `@${user.username}` : ''} {user.username ? '·' : ''} {user.email}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-blush-100/90">
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-semibold capitalize">{user.skillLevel || 'beginner'}</span>
              {user.location && <span className="rounded-full bg-white/10 px-2.5 py-1">📍 {user.location}</span>}
              {user.username && (
                <Link to={`/u/${user.username}`} className="rounded-full bg-white/10 px-2.5 py-1 font-semibold transition-colors hover:bg-white/20">
                  View public profile →
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {user.isVerified === false && (
        <div className="alert-warn flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <span>Your email is not verified yet. Verify it to secure your account.</span>
          <Link to="/verify-otp" state={{ email: user.email }} className="btn-outline !border-yellow-300 !py-1.5 !text-xs">
            Verify email
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.35fr]">
        {/* Sidebar */}
        <aside className="space-y-5">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-charcoal dark:text-ivory">Profile strength</h2>
              <span className={`text-sm font-bold ${completion >= 75 ? 'text-kelly-600 dark:text-kelly-300' : 'text-wine-700 dark:text-blush-300'}`}>{completion}%</span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-blush-100 dark:bg-gray-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${completion >= 75 ? 'bg-kelly-500' : 'bg-wine-700'}`}
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              Add your full name, role details, location and social links so readers and collaborators can find you.
            </p>
            {user.bio && (
              <p className="mt-4 border-t border-gray-100 pt-4 text-sm leading-relaxed text-gray-600 dark:border-gray-800 dark:text-gray-300">
                {user.bio}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {user.linkedin && <a href={user.linkedin} target="_blank" rel="noreferrer" className="chip-wine hover:underline">LinkedIn</a>}
              {user.githubUsername && <a href={`https://github.com/${user.githubUsername}`} target="_blank" rel="noreferrer" className="chip-wine hover:underline">GitHub</a>}
              {user.website && <a href={user.website} target="_blank" rel="noreferrer" className="chip-wine hover:underline">Website</a>}
            </div>
          </div>

          {skill && (
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-charcoal dark:text-ivory">Skill level</h2>
                <span className="chip-kelly capitalize">{skill.skillLevel}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-gray-500 dark:text-gray-400">
                <div className="rounded-xl bg-ivory p-3 dark:bg-gray-950/60">
                  <div className="font-display text-xl font-bold text-charcoal dark:text-ivory">{skill.metrics.blogCount}</div>
                  Blogs written
                </div>
                <div className="rounded-xl bg-ivory p-3 dark:bg-gray-950/60">
                  <div className="font-display text-xl font-bold text-charcoal dark:text-ivory">{skill.metrics.avgWords}</div>
                  Avg. words
                </div>
                <div className="rounded-xl bg-ivory p-3 dark:bg-gray-950/60">
                  <div className="font-display text-xl font-bold text-charcoal dark:text-ivory">{skill.metrics.codeBlocks}</div>
                  Code blocks
                </div>
                <div className="rounded-xl bg-ivory p-3 dark:bg-gray-950/60">
                  <div className="font-display text-xl font-bold text-charcoal dark:text-ivory">{skill.metrics.tagDiversity}</div>
                  Unique tags
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Profile completion form */}
        <div className="card p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory">Complete your profile</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Share a little about yourself — these details appear on your public developer profile.
            </p>
          </div>

          {err && <div className="alert-error mb-5" role="alert">{err}</div>}
          {saved && <div className="alert-success mb-5">Profile saved successfully.</div>}

          <form onSubmit={save} className="space-y-7">
            <fieldset className="space-y-4">
              <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-wine-700 dark:text-blush-300">
                Personal details
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pf-fullname" className="label">Full name</label>
                  <input id="pf-fullname" className={inputCls} placeholder="Aditi Sharma" value={form.fullName} onChange={set('fullName')} />
                </div>
                <div>
                  <label htmlFor="pf-displayname" className="label">Display name</label>
                  <input id="pf-displayname" className={inputCls} placeholder="How your name appears" value={form.name} onChange={set('name')} />
                </div>
                <div>
                  <label htmlFor="pf-email" className="label">Email address</label>
                  <input id="pf-email" className={`${inputCls} cursor-not-allowed opacity-60`} value={user.email} disabled />
                </div>
                <div>
                  <label htmlFor="pf-username" className="label">Username</label>
                  <input id="pf-username" className={inputCls} placeholder="dev_hacker" value={form.username} onChange={set('username')} maxLength={20} />
                </div>
                <div>
                  <label htmlFor="pf-contact" className="label">Contact number</label>
                  <input id="pf-contact" className={inputCls} placeholder="+91 98765 43210" value={form.contact} onChange={set('contact')} />
                </div>
                <div>
                  <label htmlFor="pf-location" className="label">Location</label>
                  <input id="pf-location" className={inputCls} placeholder="Bengaluru, India" value={form.location} onChange={set('location')} />
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-wine-700 dark:text-blush-300">
                Online presence
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pf-linkedin" className="label">LinkedIn URL</label>
                  <input id="pf-linkedin" type="url" className={inputCls} placeholder="https://linkedin.com/in/your-handle" value={form.linkedin} onChange={set('linkedin')} />
                </div>
                <div>
                  <label htmlFor="pf-github" className="label">GitHub username</label>
                  <input id="pf-github" className={inputCls} placeholder="your-github-handle" value={form.githubUsername} onChange={set('githubUsername')} />
                </div>
                <div>
                  <label htmlFor="pf-website" className="label">Website / portfolio</label>
                  <input id="pf-website" type="url" className={inputCls} placeholder="https://yourportfolio.dev" value={form.website} onChange={set('website')} />
                </div>
                <div>
                  <label htmlFor="pf-avatar" className="label">Avatar image URL</label>
                  <input id="pf-avatar" type="url" className={inputCls} placeholder="https://.../avatar.png" value={form.avatar} onChange={set('avatar')} />
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-wine-700 dark:text-blush-300">
                About you
              </legend>
              <div>
                <label htmlFor="pf-bio" className="label">Bio</label>
                <textarea
                  id="pf-bio"
                  className={inputCls}
                  rows={4}
                  placeholder="Security researcher, backend developer, CTF player... Tell the community what you build."
                  value={form.bio}
                  onChange={set('bio')}
                />
              </div>
            </fieldset>

            <div className="flex flex-col-reverse items-stretch gap-3 border-t border-gray-100 pt-5 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500 dark:text-gray-400">Your email address cannot be changed here.</p>
              <button type="submit" disabled={saving} className="btn-primary !px-7">
                {saving ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Saving...
                  </>
                ) : 'Save profile'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* My posts */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory">My posts</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{blogs.length} published post{blogs.length === 1 ? '' : 's'}</p>
          </div>
          <Link to="/create" className="btn-primary !px-5 !py-2">Write a post</Link>
        </div>
        {blogs.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-100 text-xl dark:bg-wine-950">
              <span aria-hidden="true">✍️</span>
            </div>
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              You haven&apos;t written any posts yet. Your published stories will appear here.
            </p>
            <Link to="/create" className="btn-outline mt-5">Write your first post</Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
          </div>
        )}
      </section>
    </div>
  );
}
