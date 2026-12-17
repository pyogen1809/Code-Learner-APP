import Editor, { type OnMount } from '@monaco-editor/react';
import { Loader2, Play, RotateCcw, Send, Terminal } from 'lucide-react';
import { useEffect } from 'react';
import type { RunResult, TaskStatus } from '../types';

interface CenterEditorPaneProps {
  code: string;
  onChangeCode: (next: string) => void;
  onSelectionChange: (selected: string) => void;
  needsStdin: boolean;
  stdin: string;
  onChangeStdin: (next: string) => void;
  hasRunCurrentCode: boolean;
  running: boolean;
  submitting: boolean;
  status: TaskStatus;
  runResult: RunResult | null;
  onRunLocal: () => void;
  onSubmit: () => void;
  onClearEditor: () => void;
  onResetTask: () => void;
}

export function CenterEditorPane({
  code,
  onChangeCode,
  onSelectionChange,
  needsStdin,
  stdin,
  onChangeStdin,
  hasRunCurrentCode,
  running,
  submitting,
  status,
  runResult,
  onRunLocal,
  onSubmit,
  onClearEditor,
  onResetTask,
}: CenterEditorPaneProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          if (hasRunCurrentCode && !running && !submitting && code.trim()) {
            onSubmit();
          }
        } else if (!running && !submitting) {
          onRunLocal();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [hasRunCurrentCode, running, submitting, code, onRunLocal, onSubmit]);

  const handleMount: OnMount = (editor) => {
    editor.onDidChangeCursorSelection(() => {
      const model = editor.getModel();
      const sel = editor.getSelection();
      if (!model || !sel) return;
      const text = model.getValueInRange(sel).trim();
      onSelectionChange(text);
    });
  };

  const submitDisabled = !hasRunCurrentCode || running || submitting || !code.trim();

  return (
    <main className="flex h-full flex-col overflow-hidden border-b border-white/10 bg-[#050505]/95 lg:w-[42%] lg:border-b-0 lg:border-r">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a0a0a]/90 px-3 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-zinc-200">main.c</span>
          {!hasRunCurrentCode && (
            <span className="font-mono text-[10px] text-amber-400/90">
              run local required before submit
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {status === 'LOCKED_REWRITE' && (
            <button
              type="button"
              onClick={onClearEditor}
              className="rounded border border-white/15 bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-zinc-300 hover:bg-white/10"
            >
              Clear Editor
            </button>
          )}

          <button
            type="button"
            onClick={onResetTask}
            title="Reset task state and starter code"
            className="rounded border border-white/10 bg-white/[0.03] p-1.5 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onRunLocal}
            disabled={running || submitting}
            title="Ctrl+Enter"
            className="flex items-center gap-1.5 rounded border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-zinc-100 hover:bg-white/15 disabled:opacity-45"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            <span>Run Local</span>
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={submitDisabled}
            title="Ctrl+Shift+Enter (requires Run Local on current code)"
            className="flex items-center gap-1.5 rounded bg-white px-3 py-1 text-xs font-semibold text-black hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500"
          >
            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            <span>{status === 'LOCKED_REWRITE' ? 'Submit Rewrite' : 'Submit for Review'}</span>
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="min-h-[240px] flex-1">
        <Editor
          height="100%"
          language="c"
          theme="vs-dark"
          value={code}
          onChange={(val) => onChangeCode(val ?? '')}
          onMount={handleMount}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineHeight: 20,
            padding: { top: 10 },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            matchBrackets: 'always',
          }}
        />
      </div>

      {/* Bottom Output Console */}
      <div className="flex h-48 shrink-0 flex-col border-t border-white/10 bg-[#060606]/95">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            <Terminal className="h-3.5 w-3.5 text-zinc-500" />
            <span>Compiler &amp; Execution Output</span>
          </div>
          {runResult && (
            <span
              className={`font-mono text-[11px] ${
                runResult.compiled && runResult.exitCode === 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              exit={runResult.exitCode} · {runResult.durationMs}ms · {runResult.backend}
            </span>
          )}
        </div>

        <div className={`grid flex-1 grid-cols-1 overflow-hidden ${needsStdin ? 'sm:grid-cols-12' : ''}`}>
          {needsStdin && (
            <div className="flex flex-col border-b border-zinc-800/80 p-2 sm:col-span-4 sm:border-b-0 sm:border-r">
              <span className="mb-1 font-mono text-[10px] uppercase text-zinc-500">stdin</span>
              <textarea
                value={stdin}
                onChange={(e) => onChangeStdin(e.target.value)}
                placeholder="stdin input..."
                className="flex-1 resize-none rounded border border-zinc-800 bg-[#0d1015] p-1.5 font-mono text-[11px] text-zinc-200 outline-none focus:border-zinc-600"
              />
            </div>
          )}

          <div className={`flex flex-col overflow-auto p-2.5 ${needsStdin ? 'sm:col-span-8' : ''}`}>
            {runResult?.beginnerTip && (
              <div className="mb-2 rounded border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 font-mono text-[11px] text-amber-200">
                {runResult.beginnerTip}
              </div>
            )}
            <pre className="flex-1 font-mono text-[11px] leading-relaxed text-zinc-200">
              {runResult
                ? [
                    runResult.warnings ? `[warnings -Wall -Wextra]\n${runResult.warnings}\n` : '',
                    runResult.stderr ? `[stderr]\n${runResult.stderr}\n` : '',
                    runResult.stdout
                      ? `[stdout]\n${runResult.stdout}`
                      : runResult.compiled
                        ? '[stdout] (empty)'
                        : '',
                  ]
                    .filter(Boolean)
                    .join('\n')
                : 'Follow the // TODO comment above, then press Run Local (Ctrl+Enter).'}
            </pre>
          </div>
        </div>
      </div>
    </main>
  );
}
