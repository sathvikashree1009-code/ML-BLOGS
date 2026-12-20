import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [flagged, setFlagged] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = async () => {
    setLoading(true);
    setErr('');
    try {
      const [s, f] = await Promise.all([
        api.get('/analytics/admin/stats'),
        api.get('/analytics/admin/flagged'),
      ]);
      setStats(s.data);
      setFlagged(f.data.blogs || []);
    } catch (e) {
      setErr(e.response?.data?.message || 'Admin access required');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) load();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const banUser = async (id, ban) => {
    await api.post(`/analytics/admin/users/${id}/ban`, { ban });
    load();
  };

  const deleteBlog = async (id) => {
    if (!window.confirm('Delete this blog?')) return;
    await api.delete(`/analytics/admin/blogs/${id}`);
    load();
  };

  if (authLoading) {
    return <div className="flex justify-center py-24"><div className="spinner" /></div>;
  }
  if (!user) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-charcoal dark:text-ivory">Please log in</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">Administrator access is required to view this page.</p>
        <Link to="/login" className="btn-primary mt-6">Login</Link>
      </div>
    );
  }
  if (loading) {
    return <div className="flex justify-center py-24"><div className="spinner" /></div>;
  }
  if (err) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl dark:bg-red-950/40">
          <span aria-hidden="true">🛡️</span>
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-charcoal dark:text-ivory">Access denied</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{err}</p>
        <Link to="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-wine-700 dark:text-blush-300">Moderation</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-charcoal dark:text-ivory">Admin panel</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">Monitor platform activity and review flagged content.</p>
      </header>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Users', value: stats.users, icon: '👥', tone: 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200' },
            { label: 'Blogs', value: stats.blogs, icon: '📚', tone: 'bg-kelly-100 text-kelly-800 dark:bg-kelly-950 dark:text-kelly-300' },
            { label: 'Flagged', value: stats.flagged, icon: '🚩', tone: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300' },
          ].map((s) => (
            <div key={s.label} className="card card-hover p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{s.label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-base ${s.tone}`} aria-hidden="true">{s.icon}</span>
              </div>
              <div className="mt-3 font-display text-4xl font-bold tracking-tight text-charcoal dark:text-ivory">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card p-6 sm:p-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-charcoal dark:text-ivory">Flagged content</h2>
          <span className="chip-wine">{flagged.length} item{flagged.length === 1 ? '' : 's'}</span>
        </div>
        {flagged.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 px-6 py-10 text-center dark:border-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">No flagged content. The community looks healthy.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {flagged.map((b) => (
              <li key={b._id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <Link to={`/blog/${b._id}`} className="font-display text-base font-bold text-charcoal transition-colors hover:text-wine-700 dark:text-ivory dark:hover:text-blush-300">
                      {b.title}
                    </Link>
                    <div className="mt-1.5 flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <span>by {b.author?.name || 'Unknown'} {b.author?.email ? `(${b.author.email})` : ''}</span>
                      <span className="chip-wine !py-0.5">toxic: {b.toxicScore ?? 0}</span>
                      <span className="chip-kelly !py-0.5">vuln: {b.vulnReport?.count || 0}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => banUser(b.author?._id, true)}
                      disabled={!b.author?._id}
                      className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
                    >
                      Ban author
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBlog(b._id)}
                      className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition-colors hover:border-red-200 hover:text-red-600 dark:border-gray-700 dark:text-gray-300 dark:hover:border-red-900 dark:hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
