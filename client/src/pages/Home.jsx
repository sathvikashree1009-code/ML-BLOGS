import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import BlogCard from '../components/BlogCard';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

const FEATURES = [
  { icon: '🧠', title: 'ML Recommendations', desc: 'Personalized posts based on your reading behavior and favorite tags.', tone: 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200' },
  { icon: '🔍', title: 'Semantic Search', desc: 'Search by meaning, not just keywords, with sentence embeddings.', tone: 'bg-kelly-100 text-kelly-800 dark:bg-kelly-950 dark:text-kelly-300' },
  { icon: '🛡️', title: 'Security Scan', desc: 'Detects SQL injection, XSS, leaked secrets and weak crypto in code.', tone: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300' },
  { icon: '🚫', title: 'Toxic Filter', desc: 'NLP-based content moderation that flags abusive posts before publishing.', tone: 'bg-yellow-50 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-300' },
  { icon: '📦', title: 'GitHub Integration', desc: 'Attach repositories with stars, language and live repo details.', tone: 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200' },
  { icon: '📊', title: 'Skill Profiling', desc: 'Tracks your writing to classify you as beginner, intermediate or advanced.', tone: 'bg-kelly-100 text-kelly-800 dark:bg-kelly-950 dark:text-kelly-300' },
  { icon: '💬', title: 'AI Chatbot', desc: 'A developer assistant for questions, outlines and blog tips.', tone: 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200' },
  { icon: '🌐', title: 'PWA + i18n', desc: 'Installable, offline-ready, and available in English, Spanish and Hindi.', tone: 'bg-kelly-100 text-kelly-800 dark:bg-kelly-950 dark:text-kelly-300' },
];

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path strokeLinecap="round" d="m20 20-3.2-3.2" />
  </svg>
);

export default function Home() {
  const { user } = useAuth();
  const { t } = useLang();
  const [blogs, setBlogs] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [tags, setTags] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [semantic, setSemantic] = useState(false);
  const [activeTag, setActiveTag] = useState('');
  const [view, setView] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minRead, setMinRead] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState('');

  const load = async (q = search) => {
    setLoading(true);
    setFeedError('');
    try {
      if (view === 'following' && user) {
        const { data } = await api.get('/social/feed', { params: { page, limit: 9 } });
        setBlogs(data.blogs || []);
        setPages(data.pages || 1);
        return;
      }
      if (semantic && q.trim()) {
        const { data } = await api.get('/search/semantic', { params: { q } });
        setBlogs(data.blogs || []);
        setPages(1);
        return;
      }
      const params = { page, limit: 9 };
      if (q) params.search = q;
      if (activeTag) params.tag = activeTag;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      if (minRead) params.minRead = minRead;
      const { data } = await api.get('/blogs', { params });
      setBlogs(data.blogs || []);
      setPages(data.pages || 1);
    } catch (e) {
      setBlogs([]);
      setPages(1);
      setFeedError(e.response?.data?.message || 'Could not load posts right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, activeTag, semantic, view, dateFrom, dateTo, minRead]);

  useEffect(() => {
    api.get('/blogs/tags').then((r) => setTags(r.data.tags || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      api.get('/recommendations').then((r) => setRecommended(r.data.blogs || [])).catch(() => setRecommended([]));
    } else {
      setRecommended([]);
    }
  }, [user]);

  useEffect(() => {
    if (!user && view === 'following') setView('all');
  }, [user, view]);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);
    load(search);
  };

  const activeFilterCount = [dateFrom, dateTo, minRead].filter(Boolean).length;
  const clearFilters = () => {
    setDateFrom('');
    setDateTo('');
    setMinRead('');
    setPage(1);
  };

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* ---------------- Hero ---------------- */}
      <section className="relative grid items-center gap-10 pt-2 sm:pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div aria-hidden className="pointer-events-none absolute -left-36 -top-28 -z-10 h-80 w-80 rounded-full bg-blush-300/40 blur-3xl dark:bg-wine-900/25" />

        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-blush-200 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-wine-800 backdrop-blur dark:border-wine-800 dark:bg-wine-950/40 dark:text-blush-200">
            <span className="h-1.5 w-1.5 rounded-full bg-kelly-500" />
            ML-powered publishing for developers &amp; hackers
          </span>

          <h1 className="mt-5 text-balance font-display text-4xl font-bold leading-[1.08] tracking-tight text-charcoal dark:text-ivory sm:text-5xl lg:text-6xl">
            Write like a developer.
            <br />
            Grow with{' '}
            <span className="italic text-wine-700 dark:text-blush-300">machine learning.</span>
          </h1>

          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-gray-600 dark:text-gray-400 sm:text-lg">
            ML Blogs is a machine-learning based blogging platform for developers and hackers. Write in
            Markdown, attach GitHub repos, and get ML-powered recommendations, semantic search,
            toxic-content filtering and security scans — all in one place.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {user ? (
              <>
                <Link to="/create" className="btn-primary !px-6 !py-3 text-base">Start writing</Link>
                <Link to="/playground" className="btn-outline !px-6 !py-3 text-base">Open playground</Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary !px-6 !py-3 text-base">Start writing — it&apos;s free</Link>
                <a href="#feed" className="btn-outline !px-6 !py-3 text-base">Explore posts</a>
              </>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-gray-500 dark:text-gray-400">
            {['Markdown & code blocks', 'GitHub repo cards', 'ML spam & security checks'].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="h-3.5 w-3.5 text-kelly-600" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                </svg>
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Terminal preview card */}
        <div className="relative animate-fade-up [animation-delay:120ms]">
          <div aria-hidden className="absolute -right-8 -top-10 -z-10 h-56 w-56 rounded-full bg-blush-300/50 blur-3xl dark:bg-wine-900/30" />
          <div className="card overflow-hidden rounded-3xl border-blush-200/80 shadow-lift dark:border-wine-900/60">
            <div className="flex items-center gap-3 border-b border-gray-100 bg-white/80 px-5 py-3.5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blush-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-kelly-500" />
              </div>
              <span className="truncate font-mono text-[11px] font-medium text-gray-500 dark:text-gray-400">
                secure-notes.md — ML Blogs editor
              </span>
            </div>
            <pre className="overflow-x-auto bg-charcoal p-5 font-mono text-[12.5px] leading-relaxed text-blush-100 sm:p-6">
{`# Preventing SQL injection in Node.js

Use parameterized queries instead of
string concatenation:

`}<span className="text-blush-300">{'```js'}</span>{`
const user = await db.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);
`}<span className="text-blush-300">{'```'}</span>{`

`}<span className="text-kelly-300">{'// ML Blogs insights'}</span>{`
`}<span className="text-blush-400">{'→'}</span>{` toxicity score       0.02 (safe)
`}<span className="text-blush-400">{'→'}</span>{` semantic match      94%
`}<span className="text-blush-400">{'→'}</span>{` vulnerabilities     0 found
`}
            </pre>
            <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 bg-white/80 text-center dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
              <div className="px-3 py-3.5">
                <div className="font-display text-lg font-bold text-wine-800 dark:text-blush-200">0.02</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Toxicity</div>
              </div>
              <div className="px-3 py-3.5">
                <div className="font-display text-lg font-bold text-kelly-600 dark:text-kelly-300">94%</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Semantic</div>
              </div>
              <div className="px-3 py-3.5">
                <div className="font-display text-lg font-bold text-wine-800 dark:text-blush-200">0</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Vulns</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section>
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-wine-700 dark:text-blush-300">Built for developers</span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory sm:text-3xl">
              Everything a technical blog needs
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            Machine-learning features that help you write better, reach the right readers and ship safer code.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card card-hover p-5">
              <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl text-lg ${f.tone}`}>
                <span aria-hidden="true">{f.icon}</span>
              </div>
              <div className="font-display text-base font-bold text-charcoal dark:text-ivory">{f.title}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Feed ---------------- */}
      <section id="feed" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-wine-700 dark:text-blush-300">Community feed</span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory sm:text-3xl">
              Explore the posts
            </h2>
          </div>
          {user && (
            <div className="inline-flex w-fit rounded-xl border border-gray-200 bg-white p-1 dark:border-gray-800 dark:bg-gray-900">
              {[{ key: 'all', label: t('allPosts') }, { key: 'following', label: t('following') }].map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => { setView(v.key); setPage(1); }}
                  className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                    view === v.key
                      ? 'bg-wine-800 text-white shadow-sm'
                      : 'text-gray-500 hover:text-wine-800 dark:text-gray-400 dark:hover:text-blush-200'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search bar */}
        <form onSubmit={onSearch} className="card flex flex-col gap-2 p-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <SearchIcon />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts by keyword or meaning..."
              aria-label="Search posts"
              className="w-full rounded-xl bg-transparent py-2.5 pl-9 pr-3 text-sm text-charcoal placeholder:text-gray-400 focus:outline-none dark:text-gray-100"
            />
          </div>
          <label className="flex cursor-pointer select-none items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-gray-600 transition-colors hover:bg-blush-50 dark:text-gray-400 dark:hover:bg-gray-800">
            <input type="checkbox" checked={semantic} onChange={(e) => { setSemantic(e.target.checked); setPage(1); }} className="h-4 w-4" />
            {t('semantic')}
          </label>
          <button type="submit" className="btn-primary sm:!px-6">Search</button>
        </form>

        {/* Filters + tags */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              showFilters || activeFilterCount
                ? 'border-wine-300 bg-blush-100 text-wine-800 dark:border-wine-700 dark:bg-wine-950 dark:text-blush-200'
                : 'border-gray-200 bg-white text-gray-600 hover:border-blush-300 hover:text-wine-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400'
            }`}
          >
            <span aria-hidden="true">⚙️</span>
            {showFilters ? 'Hide filters' : 'Filters'}
            {activeFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-wine-800 text-[10px] font-bold text-white">{activeFilterCount}</span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button type="button" onClick={clearFilters} className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400">
              Clear filters
            </button>
          )}
        </div>

        {showFilters && (
          <div className="card grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <div>
              <label htmlFor="filter-from" className="label !mb-1.5">From</label>
              <input id="filter-from" type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className="input !py-2" />
            </div>
            <div>
              <label htmlFor="filter-to" className="label !mb-1.5">To</label>
              <input id="filter-to" type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className="input !py-2" />
            </div>
            <div>
              <label htmlFor="filter-minread" className="label !mb-1.5">Min read (min)</label>
              <input id="filter-minread" type="number" min="1" value={minRead} onChange={(e) => { setMinRead(e.target.value); setPage(1); }} placeholder="e.g. 5" className="input !py-2" />
            </div>
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
              Date and reading-time filters apply to the standard feed.
            </div>
          </div>
        )}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setActiveTag(''); setPage(1); }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTag === ''
                  ? 'bg-wine-800 text-white shadow-wine'
                  : 'border border-gray-200 bg-white text-gray-600 hover:border-blush-300 hover:text-wine-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400'
              }`}
            >
              All topics
            </button>
            {tags.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => { setActiveTag(item.name); setPage(1); }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeTag === item.name
                    ? 'bg-wine-800 text-white shadow-wine'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-blush-300 hover:text-wine-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400'
                }`}
              >
                #{item.name} <span className="opacity-60">{item.count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Recommended */}
        {user && recommended.length > 0 && (
          <section className="space-y-4 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-lg" aria-hidden="true">✨</span>
              <h3 className="font-display text-xl font-bold text-charcoal dark:text-ivory sm:text-2xl">{t('recommended')}</h3>
              <span className="chip-kelly ml-1">ML picks</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.slice(0, 3).map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
          </section>
        )}

        {/* Latest / Following */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-charcoal dark:text-ivory sm:text-2xl">
              {activeTag ? `#${activeTag}` : view === 'following' ? t('following') : t('latestPosts')}
            </h3>
            {!loading && !feedError && blogs.length > 0 && (
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Showing {blogs.length} post{blogs.length === 1 ? '' : 's'}
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card h-56 animate-pulse p-6">
                  <div className="h-8 w-8 rounded-full bg-blush-100 dark:bg-gray-800" />
                  <div className="mt-5 h-4 w-4/5 rounded bg-gray-100 dark:bg-gray-800" />
                  <div className="mt-2.5 h-4 w-3/5 rounded bg-gray-100 dark:bg-gray-800" />
                  <div className="mt-5 h-3 w-full rounded bg-gray-100 dark:bg-gray-800" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-gray-100 dark:bg-gray-800" />
                </div>
              ))}
            </div>
          ) : feedError ? (
            <div className="alert-error flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <span>{feedError}</span>
              <button type="button" onClick={() => load(search)} className="btn-outline !py-1.5 !text-xs">Try again</button>
            </div>
          ) : blogs.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100 text-2xl dark:bg-wine-950">
                <span aria-hidden="true">📝</span>
              </div>
              <h4 className="mt-4 font-display text-xl font-bold text-charcoal dark:text-ivory">
                {activeTag ? `No posts tagged #${activeTag} yet` : view === 'following' ? 'Your following feed is empty' : 'No posts yet'}
              </h4>
              <p className="mt-1.5 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                {view === 'following'
                  ? 'Follow other writers to see their posts here.'
                  : 'Be the first to publish a post on ML Blogs.'}
              </p>
              {user ? (
                <Link to="/create" className="btn-primary mt-6">Write a post</Link>
              ) : (
                <Link to="/register" className="btn-primary mt-6">Create an account to write</Link>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
          )}
        </section>

        {pages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`h-9 w-9 rounded-xl text-sm font-semibold transition-colors ${
                  p === page
                    ? 'bg-wine-800 text-white shadow-wine'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-blush-300 hover:text-wine-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
