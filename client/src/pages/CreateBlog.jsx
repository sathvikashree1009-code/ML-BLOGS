import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export default function CreateBlog() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', tags: '', coverImage: '', status: 'published', scheduledFor: '' });
  const [repoUrl, setRepoUrl] = useState('');
  const [repo, setRepo] = useState(null);
  const [resolving, setResolving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [dupResult, setDupResult] = useState(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const uploadCover = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, coverImage: `${API_ORIGIN}${data.url}` }));
    } catch (error) {
      setErr(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const aiAssist = async (task) => {
    setAiLoading(true);
    setAiResult('');
    setErr('');
    try {
      const { data } = await api.post('/ai/assist', { content: form.content, task });
      setAiResult(data.result);
      if (task === 'tags' && data.result) {
        setForm((f) => ({ ...f, tags: data.result }));
      }
    } catch (error) {
      setErr(error.response?.data?.message || 'AI assist failed');
    } finally {
      setAiLoading(false);
    }
  };

  const checkDuplicate = async () => {
    setErr('');
    try {
      const { data } = await api.post('/ai/check-duplicate', { title: form.title, content: form.content });
      setDupResult(data);
    } catch (error) {
      setErr(error.response?.data?.message || 'Duplicate check failed');
    }
  };

  const resolveRepo = async () => {
    if (!repoUrl.trim()) return;
    setResolving(true);
    setErr('');
    try {
      const { data } = await api.get('/github/repo', { params: { url: repoUrl } });
      setRepo(data.repo);
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not resolve repo');
      setRepo(null);
    } finally {
      setResolving(false);
    }
  };

  const scanCode = async () => {
    setScanning(true);
    setErr('');
    try {
      const { data } = await api.post('/vuln/scan', { markdown: form.content });
      setScanResult(data);
    } catch (error) {
      setErr(error.response?.data?.message || 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      const payload = {
        title: form.title,
        content: form.content,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        coverImage: form.coverImage,
        status: form.status,
        scheduledFor: form.status === 'scheduled' ? new Date(form.scheduledFor).toISOString() : undefined,
        repo: repo || undefined,
      };
      const { data } = await api.post('/blogs', payload);
      navigate(`/blog/${data.blog._id}`);
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to create blog');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-7">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-wine-700 dark:text-blush-300">Editor</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-charcoal dark:text-ivory sm:text-4xl">
          Write a new post
        </h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          Use Markdown, attach a GitHub repo and let ML check your content before you publish.
        </p>
      </header>

      {err && <div className="alert-error mb-5" role="alert">{err}</div>}

      <form onSubmit={submit} className="card space-y-6 p-6 sm:p-8">
        <div>
          <label htmlFor="cb-title" className="label">Title</label>
          <input
            id="cb-title"
            className="input !py-3 font-display !text-2xl font-bold"
            placeholder="Give your post a compelling title"
            value={form.title}
            onChange={set('title')}
            required
          />
        </div>

        <div>
          <label htmlFor="cb-cover" className="label">Cover image</label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              id="cb-cover"
              className="input flex-1"
              placeholder="Paste an image URL (optional)"
              value={form.coverImage}
              onChange={set('coverImage')}
            />
            <label className={`btn-outline cursor-pointer whitespace-nowrap ${uploading ? 'opacity-60' : ''}`}>
              {uploading ? 'Uploading...' : '📁 Upload image'}
              <input type="file" accept="image/*" onChange={uploadCover} className="hidden" disabled={uploading} />
            </label>
          </div>
          {form.coverImage && (
            <img src={form.coverImage} alt="Cover preview" className="mt-3 max-h-52 w-full rounded-2xl border border-gray-200 object-cover dark:border-gray-800" />
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cb-tags" className="label">Tags</label>
            <input
              id="cb-tags"
              className="input"
              placeholder="security, nodejs, ml"
              value={form.tags}
              onChange={set('tags')}
            />
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Comma separated. Used for recommendations and discovery.</p>
          </div>

          <div>
            <label htmlFor="cb-repo" className="label">GitHub repository</label>
            <div className="flex gap-2">
              <input
                id="cb-repo"
                className="input flex-1"
                placeholder="https://github.com/user/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
              />
              <button type="button" onClick={resolveRepo} disabled={resolving} className="btn-outline whitespace-nowrap !px-4">
                {resolving ? '...' : 'Attach'}
              </button>
            </div>
            {repo && (
              <div className="mt-3 rounded-xl border border-blush-200 bg-blush-50 p-3.5 text-sm dark:border-wine-900 dark:bg-wine-950/40">
                <div className="font-semibold text-wine-800 dark:text-blush-200">{repo.name}</div>
                {repo.description && <div className="mt-0.5 text-xs text-gray-600 dark:text-gray-400">{repo.description}</div>}
                <div className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                  ⭐ {repo.stars} · {repo.language || 'Unknown'} · 🍴 {repo.forks}
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="cb-content" className="label !mb-0">Content (Markdown)</label>
            <span className="font-mono text-[11px] text-gray-400">```code blocks```</span>
          </div>
          <textarea
            id="cb-content"
            className="input min-h-[22rem] font-mono text-sm leading-relaxed"
            rows={18}
            placeholder={'Write your blog in Markdown...\n\n## A heading\n\nSome explanation with `inline code`.\n\n```js\nconsole.log("hello");\n```'}
            value={form.content}
            onChange={set('content')}
            required
          />
        </div>

        {/* AI tools */}
        <div className="rounded-2xl border border-gray-100 bg-ivory p-4 dark:border-gray-800 dark:bg-gray-950/50">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">AI assist</span>
            {['outline', 'summary', 'tags'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => aiAssist(t)}
                disabled={aiLoading || !form.content}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold capitalize text-gray-700 transition-colors hover:border-blush-300 hover:text-wine-800 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:text-blush-200"
              >
                {aiLoading ? '...' : t}
              </button>
            ))}
            <button
              type="button"
              onClick={checkDuplicate}
              disabled={!form.title || !form.content}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-blush-300 hover:text-wine-800 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:text-blush-200"
            >
              Check duplicates
            </button>
            <button
              type="button"
              onClick={scanCode}
              disabled={scanning}
              className="ml-auto rounded-lg bg-wine-800 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-wine-900 disabled:opacity-50"
            >
              {scanning ? 'Scanning...' : '🛡️ Scan code'}
            </button>
          </div>

          {aiResult && (
            <div className="mt-3 whitespace-pre-wrap rounded-xl border border-gray-200 bg-white p-3.5 text-sm leading-relaxed text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
              {aiResult}
            </div>
          )}
          {dupResult && (
            <div className={`mt-3 rounded-xl border px-3.5 py-3 text-sm ${dupResult.duplicate ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300' : 'border-kelly-200 bg-kelly-50 text-kelly-800 dark:border-kelly-800 dark:bg-kelly-950/30 dark:text-kelly-300'}`}>
              {dupResult.duplicate
                ? `Possible duplicate (${dupResult.score}% similar): ${dupResult.similarBlog?.title || ''}`
                : `No duplicates found (best match ${dupResult.score}%).`}
            </div>
          )}
          {scanResult && (
            <div className={`mt-3 text-sm font-medium ${scanResult.vulnerable ? 'text-red-600 dark:text-red-400' : 'text-kelly-700 dark:text-kelly-300'}`}>
              {scanResult.vulnerable
                ? `${scanResult.count} issue(s) found · risk score ${scanResult.riskScore}`
                : 'No vulnerabilities detected in your code blocks.'}
            </div>
          )}
          {scanResult?.vulnerable && (
            <ul className="mt-2.5 space-y-1.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs dark:border-red-900 dark:bg-red-950/30">
              {scanResult.findings.map((f, i) => (
                <li key={i} className="text-gray-700 dark:text-gray-300">
                  <span className="font-semibold text-red-600 dark:text-red-400">{f.severity}</span> · {f.type} (line {f.line}) — {f.recommendation}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Publish bar */}
        <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 dark:border-gray-800 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="cb-status" className="label !mb-0">Status</label>
            <select id="cb-status" className="input !w-auto !py-2" value={form.status} onChange={set('status')}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
            </select>
            {form.status === 'scheduled' && (
              <input
                type="datetime-local"
                aria-label="Schedule date and time"
                className="input !w-auto !py-2"
                value={form.scheduledFor || ''}
                onChange={set('scheduledFor')}
                required
              />
            )}
          </div>
          <button type="submit" disabled={saving} className="btn-primary sm:ml-auto !px-7">
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Publishing...
              </>
            ) : form.status === 'draft' ? 'Save draft' : form.status === 'scheduled' ? 'Schedule post' : 'Publish post'}
          </button>
        </div>
      </form>
    </div>
  );
}
