import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import { readingTime } from '../utils';

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export default function BlogDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [blog, setBlog] = useState(null);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [related, setRelated] = useState([]);
  const [copied, setCopied] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [err, setErr] = useState('');

  const headings = useMemo(() => {
    if (!blog) return [];
    const lines = (blog.content || '').split('\n');
    const out = [];
    let inCode = false;
    for (const line of lines) {
      if (line.trim().startsWith('```')) {
        inCode = !inCode;
        continue;
      }
      if (inCode) continue;
      const m = line.match(/^(#{1,3})\s+(.+)$/);
      if (m) {
        const level = m[1].length;
        const text = m[2].trim();
        out.push({ level, text, id: slugify(text) });
      }
    }
    return out;
  }, [blog]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  useEffect(() => {
    setBlog(null);
    setErr('');
    api
      .get(`/blogs/${id}`)
      .then((r) => {
        setBlog(r.data.blog);
        setLikeCount(r.data.blog.likes?.length || 0);
        if (user) setLiked(Boolean(r.data.blog.likes?.includes(user.id)));
      })
      .catch((e) => setErr(e.response?.data?.message || 'Post not found.'));
    api.get(`/bookmarks/related/${id}`).then((r) => setRelated(r.data.blogs || [])).catch(() => {});
  }, [id, user]);

  useEffect(() => {
    if (!user) {
      setBookmarked(false);
      return;
    }
    api
      .get('/bookmarks')
      .then((r) => {
        const ids = (r.data.blogs || []).map((b) => b._id);
        setBookmarked(ids.includes(id));
      })
      .catch(() => {});
  }, [user, id]);

  const like = async () => {
    try {
      const { data } = await api.post(`/blogs/${id}/like`);
      if (data.liked) {
        setLiked(true);
        setLikeCount((c) => c + 1);
      } else {
        setLiked(false);
        setLikeCount((c) => Math.max(0, c - 1));
      }
    } catch {
      /* ignore */
    }
  };

  const bookmark = async () => {
    try {
      const { data } = await api.post(`/bookmarks/${id}`);
      setBookmarked(Boolean(data.bookmarked));
    } catch {
      /* ignore */
    }
  };

  if (err) {
    return (
      <div className="card mx-auto max-w-md rounded-3xl p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-charcoal dark:text-ivory">Post unavailable</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{err}</p>
        <Link to="/" className="btn-primary mt-6">Back to feed</Link>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="flex justify-center py-24">
        <div className="spinner" />
      </div>
    );
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const authorName = blog.author?.name || 'Unknown';

  return (
    <div className="mx-auto max-w-3xl">
      <article>
        <header className="mb-8">
          {blog.tags?.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {blog.tags.map((t) => (
                <span key={t} className="rounded-full bg-blush-100 px-3 py-1 text-xs font-semibold text-wine-800 dark:bg-wine-950 dark:text-blush-200">
                  #{t}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-balance font-display text-3xl font-bold leading-tight tracking-tight text-charcoal dark:text-ivory sm:text-5xl">
            {blog.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-200 text-sm font-bold text-wine-900 dark:bg-wine-900 dark:text-blush-200">
                {authorName.charAt(0).toUpperCase()}
              </span>
              <div>
                <div className="text-sm font-semibold text-charcoal dark:text-gray-100">
                  {blog.author?.username ? (
                    <Link to={`/u/${blog.author.username}`} className="hover:text-wine-700 dark:hover:text-blush-300">{authorName}</Link>
                  ) : authorName}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="rounded-full bg-white px-3 py-1.5 font-medium shadow-soft dark:bg-gray-900">{readingTime(blog.content)}</span>
              <span className="rounded-full bg-white px-3 py-1.5 font-medium shadow-soft dark:bg-gray-900">👁 {blog.views} views</span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Share</span>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(blog.title)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline !px-3 !py-1.5 !text-xs"
            >
              𝕏 Post
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline !px-3 !py-1.5 !text-xs"
            >
              in LinkedIn
            </a>
            <button type="button" onClick={copyLink} className="btn-outline !px-3 !py-1.5 !text-xs">
              {copied ? '✓ Copied!' : '🔗 Copy link'}
            </button>
          </div>
        </header>

        {blog.coverImage && (
          <img
            src={blog.coverImage}
            alt=""
            className="mb-9 max-h-[440px] w-full rounded-3xl border border-gray-100 object-cover shadow-lift dark:border-gray-800"
          />
        )}

        {headings.length > 2 && (
          <nav className="card mb-9 p-5 sm:p-6" aria-label="Table of contents">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-wine-700 dark:bg-blush-300" />
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Table of contents</div>
            </div>
            <ul className="space-y-1.5 text-sm">
              {headings.map((h, i) => (
                <li key={`${h.id}-${i}`} style={{ paddingLeft: `${(h.level - 1) * 14}px` }}>
                  <a href={`#${h.id}`} className="text-gray-600 transition-colors hover:text-wine-700 dark:text-gray-400 dark:hover:text-blush-300">
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="prose max-w-none">
          <ReactMarkdown
            components={{
              h1({ children }) {
                return <h1 id={slugify(children)}>{children}</h1>;
              },
              h2({ children }) {
                return <h2 id={slugify(children)}>{children}</h2>;
              },
              h3({ children }) {
                return <h3 id={slugify(children)}>{children}</h3>;
              },
              code({ node, inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '');
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={vscDarkPlus}
                    language={match[1]}
                    PreTag="div"
                    customStyle={{ margin: '1.4rem 0', borderRadius: '1rem', background: '#28242A', padding: '1.15rem 1.25rem', fontSize: '0.84rem' }}
                    codeTagProps={{ style: { fontFamily: '"JetBrains Mono", ui-monospace, monospace' } }}
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code {...props}>{children}</code>
                );
              },
            }}
          >
            {blog.content}
          </ReactMarkdown>
        </div>

        {blog.repo?.url && (
          <div className="card mt-10 p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-charcoal dark:text-ivory">
              <span aria-hidden="true">📦</span> Attached repository
            </h3>
            <a href={blog.repo.url} target="_blank" rel="noreferrer" className="link mt-2 inline-block font-semibold">
              {blog.repo.name || blog.repo.url} ↗
            </a>
            {blog.repo.description && <p className="mt-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{blog.repo.description}</p>}
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
              {blog.repo.language && <span className="chip-wine">🔵 {blog.repo.language}</span>}
              <span className="chip-kelly">⭐ {blog.repo.stars ?? 0}</span>
              {blog.repo.forks !== undefined && <span className="chip-kelly">🍴 {blog.repo.forks}</span>}
              {blog.repo.updatedAt && <span className="chip-wine">Updated {new Date(blog.repo.updatedAt).toLocaleDateString()}</span>}
            </div>
          </div>
        )}

        {blog.vulnReport && blog.vulnReport.count > 0 && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/30 sm:p-6">
            <h3 className="font-display text-lg font-bold text-red-700 dark:text-red-300">
              🛡️ Security scan: {blog.vulnReport.count} issue{blog.vulnReport.count === 1 ? '' : 's'} found · risk {blog.vulnReport.riskScore}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {blog.vulnReport.findings.map((f, i) => (
                <li key={i} className="rounded-xl border border-red-100 bg-white p-3.5 dark:border-red-900/50 dark:bg-gray-900">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${f.severity === 'high' ? 'bg-red-600 text-white' : f.severity === 'medium' ? 'bg-yellow-500 text-white' : 'bg-gray-500 text-white'}`}>
                      {f.severity}
                    </span>
                    <span className="font-semibold text-charcoal dark:text-gray-100">{f.type}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">line {f.line}</span>
                  </div>
                  {f.snippet && (
                    <code className="mt-2 block break-all rounded-lg bg-ivory px-2.5 py-1.5 font-mono text-xs text-gray-600 dark:bg-gray-950 dark:text-gray-400">
                      {f.snippet}
                    </code>
                  )}
                  <p className="mt-2 text-xs text-wine-700 dark:text-blush-300">💡 {f.recommendation}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        {blog.vulnReport && blog.vulnReport.count === 0 && (
          <div className="alert-success mt-8">🛡️ Security scan: no vulnerabilities detected.</div>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-6 dark:border-gray-800">
          <button
            type="button"
            onClick={like}
            disabled={!user}
            aria-pressed={liked}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
              liked ? 'bg-red-500 text-white hover:bg-red-600' : 'border border-gray-200 bg-white text-gray-700 hover:border-red-200 hover:text-red-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200'
            }`}
          >
            ❤ {likeCount}
          </button>
          {user && (
            <button
              type="button"
              onClick={bookmark}
              aria-pressed={bookmarked}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                bookmarked ? 'bg-wine-800 text-white hover:bg-wine-900' : 'border border-gray-200 bg-white text-gray-700 hover:border-blush-300 hover:text-wine-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200'
              }`}
            >
              {bookmarked ? '🔖 Saved' : '🔖 Save'}
            </button>
          )}
          <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">👁 {blog.views} views · {readingTime(blog.content)}</span>
        </div>

        {related.length > 0 && (
          <section className="mt-12">
            <h3 className="mb-4 font-display text-2xl font-bold text-charcoal dark:text-ivory">Related posts</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {related.map((b) => (
                <Link key={b._id} to={`/blog/${b._id}`} className="card card-hover block p-5">
                  <div className="font-display text-lg font-bold leading-snug text-charcoal dark:text-ivory">{b.title}</div>
                  <div className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                    {b.author?.name || 'Unknown'} · {readingTime(b.content)}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>

      <CommentSection blogId={id} />
    </div>
  );
}
