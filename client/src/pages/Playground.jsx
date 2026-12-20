import React, { useState } from 'react';
import api from '../api';

const DEFAULT_CODE = 'console.log("Hello, world!");\nfor (let i = 0; i < 3; i++) console.log(i);';

export default function Playground() {
  const [lang, setLang] = useState('js');
  const [code, setCode] = useState(DEFAULT_CODE);
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setOutput('');
    if (lang === 'js') {
      try {
        const logs = [];
        const fakeConsole = {
          log: (...a) => logs.push(a.map(String).join(' ')),
          error: (...a) => logs.push('ERR: ' + a.map(String).join(' ')),
        };
        // eslint-disable-next-line no-new-func
        const fn = new Function('console', code);
        fn(fakeConsole);
        setOutput(logs.join('\n') || '(no output)');
      } catch (e) {
        setOutput('Error: ' + e.message);
      } finally {
        setRunning(false);
      }
      return;
    }
    try {
      const { data } = await api.post('/run/python', { code });
      setOutput((data.output || '') + (data.error ? `\n${data.error}` : ''));
    } catch (e) {
      setOutput('Error: ' + (e.response?.data?.message || e.message));
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-wine-700 dark:text-blush-300">Developer tools</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-charcoal dark:text-ivory">Code playground</h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          Run JavaScript in your browser or Python through the backend (5 second timeout).
        </p>
      </header>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <label htmlFor="pg-lang" className="label !mb-0">Language</label>
          <select
            id="pg-lang"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="input !w-auto !py-2"
          >
            <option value="js">JavaScript</option>
            <option value="python">Python</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setCode(''); setOutput(''); }}
            className="btn-outline !py-2"
          >
            Clear
          </button>
          <button type="button" onClick={run} disabled={running} className="btn-primary !py-2">
            {running ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Running...
              </>
            ) : '▶ Run code'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-gray-800 bg-charcoal shadow-lift">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-blush-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-kelly-500" />
            <span className="ml-2 font-mono text-[11px] text-blush-100/70">{lang === 'js' ? 'script.js' : 'main.py'}</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={16}
            aria-label="Code editor"
            className="w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed text-blush-50 placeholder:text-gray-500 focus:outline-none"
            spellCheck={false}
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-soft dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Output</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
              <span className="h-1.5 w-1.5 rounded-full bg-kelly-500" /> Result
            </span>
          </div>
          <pre className="min-h-[19rem] whitespace-pre-wrap break-words p-4 font-mono text-sm leading-relaxed text-charcoal dark:text-gray-100">
            {output || <span className="text-gray-400 dark:text-gray-500">Output will appear here...</span>}
          </pre>
        </div>
      </div>
    </div>
  );
}
