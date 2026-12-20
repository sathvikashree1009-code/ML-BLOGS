import React from 'react';
import { Link } from 'react-router-dom';

export default function AuthShell({ title, subtitle, children, footer, wide = false }) {
  return (
    <div className="relative mx-auto flex w-full flex-col items-center px-1 py-4 sm:py-10">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-6 h-64 w-64 rounded-full bg-blush-300/45 blur-3xl dark:bg-wine-900/30" />
        <div className="absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-blush-200/50 blur-3xl dark:bg-wine-950/40" />
      </div>

      <div className={`w-full animate-fade-up ${wide ? 'max-w-lg' : 'max-w-md'}`}>
        <div className="mb-6 flex flex-col items-center text-center">
          <Link to="/" className="group inline-flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-wine-700 to-wine-900 font-display text-xl font-bold text-blush-200 shadow-wine transition-transform duration-300 group-hover:-rotate-3">
              M
            </span>
            <span className="font-display text-2xl font-bold tracking-tight text-charcoal dark:text-ivory">
              ML Blogs
            </span>
          </Link>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-charcoal dark:text-ivory sm:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              {subtitle}
            </p>
          )}
        </div>

        <div className="card rounded-3xl p-6 sm:p-8">{children}</div>

        {footer && (
          <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">{footer}</div>
        )}
      </div>
    </div>
  );
}
