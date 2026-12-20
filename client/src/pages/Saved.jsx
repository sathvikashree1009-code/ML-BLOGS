import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/BlogCard';

export default function Saved() {
  const { user, loading: authLoading } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get('/bookmarks')
      .then((r) => setBlogs(r.data.blogs || []))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading) {
    return <div className="flex justify-center py-24"><div className="spinner" /></div>;
  }

  if (!user) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100 text-2xl dark:bg-wine-950">
          <span aria-hidden="true">🔖</span>
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-charcoal dark:text-ivory">Login to see saved posts</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          Bookmark posts while reading and they&apos;ll appear here.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/login" className="btn-primary">Login</Link>
          <Link to="/register" className="btn-outline">Create account</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-wine-700 dark:text-blush-300">Your library</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-charcoal dark:text-ivory">Saved posts</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          {blogs.length > 0 ? `${blogs.length} post${blogs.length === 1 ? '' : 's'} saved for later.` : 'Bookmark posts to build your reading list.'}
        </p>
      </header>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card h-52 animate-pulse p-6">
              <div className="h-3 w-1/3 rounded bg-gray-100 dark:bg-gray-800" />
              <div className="mt-5 h-4 w-4/5 rounded bg-gray-100 dark:bg-gray-800" />
              <div className="mt-3 h-3 w-full rounded bg-gray-100 dark:bg-gray-800" />
            </div>
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100 text-2xl dark:bg-wine-950">
            <span aria-hidden="true">🔖</span>
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-charcoal dark:text-ivory">No saved posts yet</h2>
          <p className="mt-1.5 max-w-sm text-sm text-gray-500 dark:text-gray-400">
            Tap the Save button on any post to keep it here for later.
          </p>
          <Link to="/" className="btn-primary mt-6">Browse posts</Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
        </div>
      )}
    </div>
  );
}
