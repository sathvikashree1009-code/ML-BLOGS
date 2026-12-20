import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const formatDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function CommentSection({ blogId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get(`/comments/blog/${blogId}`);
      setComments(data.comments || []);
    } catch {
      setComments([]);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    setFetching(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blogId]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!text.trim()) return setErr('Please write a comment before posting.');
    setLoading(true);
    try {
      await api.post(`/comments/blog/${blogId}`, { content: text.trim(), parent: replyTo });
      setText('');
      setReplyTo(null);
      await load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not post your comment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    setErr('');
    try {
      await api.delete(`/comments/${id}`);
      await load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not delete the comment.');
    }
  };

  const topLevel = comments.filter((c) => !c.parent);
  const repliesOf = (id) => comments.filter((c) => c.parent === id || c.parent?._id === id);

  const renderComment = (c, nested = false) => {
    const authorName = c.author?.name || 'Unknown';
    const authorId = typeof c.author === 'object' ? c.author?._id : c.author;
    const canDelete = user && (user.id === authorId || user.id === c.author);
    return (
      <div
        key={c._id}
        className={`rounded-2xl border border-gray-200/80 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 ${
          nested ? 'ml-5 mt-3 border-l-2 border-l-blush-300 dark:border-l-wine-700 sm:ml-8' : ''
        }`}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blush-100 text-[10px] font-bold text-wine-800 dark:bg-wine-950 dark:text-blush-200">
              {authorName.charAt(0).toUpperCase()}
            </span>
            <span className="truncate font-semibold text-charcoal dark:text-gray-100">{authorName}</span>
            <span className="text-gray-400 dark:text-gray-500">{formatDate(c.createdAt)}</span>
          </div>
          {canDelete && (
            <button
              type="button"
              onClick={() => remove(c._id)}
              className="shrink-0 rounded-lg px-2 py-0.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              Delete
            </button>
          )}
        </div>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">{c.content}</p>
        {user && (
          <div className="mt-2.5 flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setReplyTo(c._id)}
              className="font-semibold text-gray-500 transition-colors hover:text-wine-700 dark:text-gray-400 dark:hover:text-blush-300"
            >
              ↩ Reply
            </button>
          </div>
        )}
        {!nested && repliesOf(c._id).map((r) => renderComment(r, true))}
      </div>
    );
  };

  return (
    <section className="mt-12 border-t border-gray-200 pt-8 dark:border-gray-800">
      <div className="mb-5 flex items-center gap-2.5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory">Comments</h2>
        <span className="chip-wine">{comments.length}</span>
      </div>

      {err && <div className="alert-error mb-4" role="alert">{err}</div>}

      {user ? (
        <form onSubmit={submit} className="card mb-7 p-4 sm:p-5">
          {replyTo && (
            <div className="mb-2.5 flex items-center justify-between rounded-xl bg-blush-50 px-3.5 py-2 text-xs text-wine-800 dark:bg-wine-950/50 dark:text-blush-200">
              <span>Replying to a comment</span>
              <button type="button" onClick={() => setReplyTo(null)} className="font-semibold underline">Cancel</button>
            </div>
          )}
          <label htmlFor="comment-text" className="sr-only">Write a comment</label>
          <textarea
            id="comment-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Share your thoughts, questions or feedback..."
            className="input resize-y"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-gray-500 dark:text-gray-400">Commenting as {user.fullName || user.name}</span>
            <button type="submit" disabled={loading} className="btn-primary !px-5 !py-2">
              {loading ? 'Posting...' : replyTo ? 'Post reply' : 'Post comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="card mb-7 flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <p className="text-sm text-gray-600 dark:text-gray-400">Join the discussion — log in to leave a comment.</p>
          <div className="flex gap-2">
            <Link to="/login" className="btn-primary !px-5 !py-2">Login</Link>
            <Link to="/register" className="btn-outline !px-5 !py-2">Sign up</Link>
          </div>
        </div>
      )}

      <div className="space-y-3.5">
        {fetching ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800/70" />
            ))}
          </div>
        ) : topLevel.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 px-6 py-10 text-center dark:border-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          topLevel.map((c) => renderComment(c))
        )}
      </div>
    </section>
  );
}
