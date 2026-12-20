import React, { useState } from 'react';

export default function PasswordInput({ className = '', ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        type={show ? 'text' : 'password'}
        className={`input pr-[4.25rem] ${className}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1 text-xs font-semibold text-gray-500 transition-colors hover:bg-blush-100 hover:text-wine-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-blush-200"
      >
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
