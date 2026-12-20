import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const STAT_META = [
  { key: 'posts', label: 'Posts', icon: '📝', tone: 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200' },
  { key: 'views', label: 'Total views', icon: '👁', tone: 'bg-kelly-100 text-kelly-800 dark:bg-kelly-950 dark:text-kelly-300' },
  { key: 'likes', label: 'Total likes', icon: '❤', tone: 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200' },
  { key: 'comments', label: 'Comments', icon: '💬', tone: 'bg-kelly-100 text-kelly-800 dark:bg-kelly-950 dark:text-kelly-300' },
];

export default function Analytics() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api.get('/analytics/me').then((r) => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  if (authLoading || (user && loading)) {
    return <div className="flex justify-center py-24"><div className="spinner" /></div>;
  }

  if (!user) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-charcoal dark:text-ivory">Please log in</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">Log in to see analytics for your posts.</p>
        <Link to="/login" className="btn-primary mt-6">Login</Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">No analytics data available yet.</p>
      </div>
    );
  }

  const maxViews = Math.max(1, ...data.daily.map((d) => d.views));
  const totals = data.totals || {};

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-wine-700 dark:text-blush-300">Your writing</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-charcoal dark:text-ivory">Analytics</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">Views, likes and engagement across your posts.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_META.map((s) => (
          <div key={s.key} className="card card-hover p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{s.label}</span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-base ${s.tone}`} aria-hidden="true">{s.icon}</span>
            </div>
            <div className="mt-3 font-display text-4xl font-bold tracking-tight text-charcoal dark:text-ivory">
              {totals[s.key] ?? 0}
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-charcoal dark:text-ivory">Views over last 14 days</h2>
          <span className="chip-wine">Daily</span>
        </div>
        <div className="flex h-44 items-end gap-1.5 sm:gap-2">
          {data.daily.map((d) => (
            <div key={d.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-wine-800 to-blush-300 transition-all duration-300 hover:from-wine-900 hover:to-blush-400"
                style={{ height: `${Math.max(d.views ? 4 : 0, (d.views / maxViews) * 100)}%` }}
                title={`${d.date}: ${d.views} views`}
              />
              <span className="origin-center text-[9px] font-medium text-gray-500 dark:text-gray-400">{d.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6 sm:p-7">
        <h2 className="mb-4 font-display text-lg font-bold text-charcoal dark:text-ivory">Top posts</h2>
        {data.topPosts.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No posts yet. Publish your first post to see analytics.</p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {data.topPosts.map((p, i) => (
              <li key={p.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blush-100 text-xs font-bold text-wine-800 dark:bg-wine-950 dark:text-blush-200">
                    {i + 1}
                  </span>
                  <a href={`/blog/${p.id}`} className="truncate font-medium text-charcoal transition-colors hover:text-wine-700 dark:text-gray-100 dark:hover:text-blush-300">
                    {p.title}
                  </a>
                </div>
                <span className="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {p.views} views · {p.likes} likes
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
