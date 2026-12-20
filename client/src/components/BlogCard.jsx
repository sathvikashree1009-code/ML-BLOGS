import React from 'react';
import { Link } from 'react-router-dom';
import { readingTime } from '../utils';

export default function BlogCard({ blog }) {
  const author = blog.author || {};
  const authorName = author.name || 'Unknown';
  return (
    <article className="card card-hover group flex h-full flex-col p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 text-xs text-gray-500 dark:text-gray-400">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blush-100 text-xs font-bold text-wine-800 dark:bg-wine-950 dark:text-blush-200">
          {authorName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          {author.username ? (
            <Link
              to={`/u/${author.username}`}
              className="block truncate font-semibold text-charcoal transition-colors hover:text-wine-700 dark:text-gray-100 dark:hover:text-blush-300"
            >
              {authorName}
            </Link>
          ) : (
            <span className="block truncate font-semibold text-charcoal dark:text-gray-100">{authorName}</span>
          )}
          <span className="block text-[11px] text-gray-500 dark:text-gray-400">
            {new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
      </div>

      <Link to={`/blog/${blog._id}`} className="block">
        <h2 className="font-display text-xl font-bold leading-snug tracking-tight text-charcoal transition-colors group-hover:text-wine-700 dark:text-ivory dark:group-hover:text-blush-200">
          {blog.title}
        </h2>
      </Link>

      <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
        {blog.excerpt || 'Read the full post on ML Blogs.'}
      </p>

      {blog.tags?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {blog.tags.slice(0, 4).map((t) => (
            <span key={t} className="rounded-full bg-blush-50 px-2.5 py-0.5 text-[11px] font-semibold text-wine-700 dark:bg-wine-950/60 dark:text-blush-200">
              #{t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 flex items-center gap-4 border-t border-gray-100 pt-3.5 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
        <span className="inline-flex items-center gap-1">{readingTime(blog.content)}</span>
        <span className="inline-flex items-center gap-1">👁 {blog.views || 0}</span>
        <span className="inline-flex items-center gap-1">❤ {blog.likes?.length || 0}</span>
        {blog.vulnReport?.count > 0 && (
          <span className="ml-auto inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
            🛡 {blog.vulnReport.count}
          </span>
        )}
      </div>
    </article>
  );
}
