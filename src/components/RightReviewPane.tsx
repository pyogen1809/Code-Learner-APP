import { DiffEditor } from '@monaco-editor/react';
import { ArrowRight, Loader2, RefreshCw, Send } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';
import type { TaskData } from '../types';

interface RightReviewPaneProps {
  task: TaskData;
  userCode: string;
  selectedCode: string;
  hasNextDrill: boolean;
  nextDrillLabel: string;
  hasNextTopic: boolean;
  nextTopicLocked: boolean;
  practicing: boolean;
  onNextDrill: () => void;
  onPracticeAnother: () => void;
  onNextTopic: () => void;
  onClearForRewrite: () => void;
  onSaveCrashNote: (note: string) => Promise<void>;
}

export function RightReviewPane({
  task,
  userCode,
  selectedCode,
  hasNextDrill,
  nextDrillLabel,
  hasNextTopic,
  nextTopicLocked,
  practicing,
  onNextDrill,
  onPracticeAnother,
  onNextTopic,
  onClearForRewrite,
  onSaveCrashNote,
}: RightReviewPaneProps) {
  const [refTab, setRefTab] = useState<'code' | 'diff'>('code');
  const [question, setQuestion] = useState('');
  const [qaReply, setQaReply] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  const [noteInput, setNoteInput] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  const status = task.progress.status;
  const feedback = task.progress.lastFeedback;
  const referenceUnlocked = Boolean(task.referenceCode);
  const passed = status === 'PASS_SUBOPTIMAL' || status === 'PASS_OPTIMAL';

  const bannerText =
    feedback?.banner ??
    (status === 'PASS_OPTIMAL'
      ? 'PASS — OPTIMAL'
      : status === 'PASS_SUBOPTIMAL'
        ? 'PASS — SUBOPTIMAL'
        : status === 'LOCKED_REWRITE'
          ? 'LOCKED — REWRITE REQUIRED'
          : status === 'FAIL_RETRY'
            ? 'FAIL — LOGIC/OUTPUT ERROR'
            : 'READY — RUN & SUBMIT');

  const bannerStyle =
    status === 'PASS_OPTIMAL'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
      : status === 'PASS_SUBOPTIMAL'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
        : status === 'LOCKED_REWRITE' || status === 'FAIL_RETRY'
          ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
          : 'border-zinc-800 bg-[#12161d] text-zinc-400';

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || asking) return;
    setAsking(true);
    try {
      const res = await api.askConcept({
        title: task.title,
        howItWorks: task.howItWorks,
        question: question.trim(),
        selectedCode,
      });
      setQaReply(res.answer);
      setQuestion('');
    } catch (err) {
      setQaReply(err instanceof Error ? err.message : 'Unable to answer right now.');
    } finally {
      setAsking(false);
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    await onSaveCrashNote(noteInput.trim());
    setNoteInput('');
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2500);
  };

  return (
    <aside className="flex h-full flex-col overflow-hidden bg-[#080808]/90 backdrop-blur-md lg:w-[28%]">
      {/* Header */}
      <div className="border-b border-white/10 px-4 py-3">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
          Senior Engineer Review
        </div>
        <div className={`mt-2 rounded border px-2.5 py-1.5 font-mono text-xs font-semibold ${bannerStyle}`}>
          {bannerText}
        </div>
      </div>

      {/* Scrollable Review Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {!feedback && (
          <p className="text-xs leading-relaxed text-zinc-400">
            Write your code inside <code className="text-zinc-200">main()</code>, test it with{' '}
            <code className="text-zinc-200">Run Local</code>, then click{' '}
            <code className="text-zinc-200">Submit for Review</code>.
          </p>
        )}

        {feedback && (
          <>
            <section>
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Diagnostic
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  {feedback.aiPowered ? 'gemini review' : 'compiler/static check'}
                </span>
              </div>
              <pre className="whitespace-pre-wrap rounded border border-zinc-800 bg-[#090b0e] p-2.5 font-sans text-xs leading-relaxed text-zinc-200">
                {feedback.diagnostic}
              </pre>
            </section>

            {feedback.suite.results.length > 0 && (
              <section className="space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Test Cases ({feedback.suite.durationMs}ms)
                </div>
                {feedback.suite.results.map((r, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between rounded border px-2 py-1 font-mono text-[11px] ${
                      r.passed
                        ? 'border-emerald-900/60 bg-emerald-950/30 text-emerald-300'
                        : 'border-rose-900/60 bg-rose-950/30 text-rose-300'
                    }`}
                  >
                    <span className="truncate pr-2">{r.description}</span>
                    <span className="shrink-0 font-semibold">{r.passed ? 'PASS' : 'FAIL'}</span>
                  </div>
                ))}
              </section>
            )}
          </>
        )}

        {/* Reference Comparison View */}
        {referenceUnlocked && task.referenceCode && (
          <section className="space-y-2 border-t border-zinc-800 pt-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                {status === 'LOCKED_REWRITE' ? 'Working Reference Solution' : 'Optimal Engineering Reference'}
              </span>
              <div className="flex rounded border border-zinc-800 bg-[#090b0e] p-0.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setRefTab('code')}
                  className={`rounded px-2 py-0.5 ${
                    refTab === 'code' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500'
                  }`}
                >
                  Reference
                </button>
                <button
                  type="button"
                  onClick={() => setRefTab('diff')}
                  className={`rounded px-2 py-0.5 ${
                    refTab === 'diff' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500'
                  }`}
                >
                  Diff
                </button>
              </div>
            </div>

            {refTab === 'code' ? (
              <pre className="max-h-56 overflow-auto rounded border border-zinc-800 bg-[#090b0e] p-2.5 font-mono text-[11px] leading-relaxed text-emerald-200/90">
                {task.referenceCode}
              </pre>
            ) : (
              <div className="h-56 overflow-hidden rounded border border-zinc-800">
                <DiffEditor
                  height="100%"
                  language="c"
                  theme="vs-dark"
                  original={userCode}
                  modified={task.referenceCode}
                  options={{
                    readOnly: true,
                    renderSideBySide: false,
                    minimap: { enabled: false },
                    fontSize: 11,
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>
            )}

            {task.referenceRationale && (
              <p className="text-[11px] leading-relaxed text-zinc-400">
                <strong className="text-zinc-300">Why:</strong> {task.referenceRationale}
              </p>
            )}
          </section>
        )}

        {/* State B: Rewrite Required */}
        {status === 'LOCKED_REWRITE' && (
          <div className="border-t border-zinc-800 pt-3">
            <button
              type="button"
              onClick={onClearForRewrite}
              className="w-full rounded border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 font-mono text-xs font-medium text-rose-200 hover:bg-rose-500/25"
            >
              Clear Editor &amp; Rewrite from Memory
            </button>
          </div>
        )}

        {/* Passed: Adaptive Practice Another vs Next Topic */}
        {passed && (
          <div className="space-y-2 border-t border-zinc-800 pt-3">
            {status === 'PASS_SUBOPTIMAL' && (
              <div className="rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 font-mono text-[11px] text-amber-200">
                You can refine your code (try {task.progress.optimizeAttempts}/3) or choose next step:
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {hasNextDrill ? (
                <button
                  type="button"
                  onClick={onNextDrill}
                  className="flex items-center justify-center gap-1.5 rounded border border-sky-500/40 bg-sky-500/15 px-2.5 py-2 text-xs font-medium text-sky-100 hover:bg-sky-500/25"
                >
                  <span>{nextDrillLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onPracticeAnother}
                  disabled={practicing}
                  className="flex items-center justify-center gap-1.5 rounded border border-zinc-700 bg-[#141820] px-2.5 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-800 disabled:opacity-50"
                >
                  {practicing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>Practice Another</span>
                </button>
              )}

              {hasNextTopic ? (
                <button
                  type="button"
                  onClick={onNextTopic}
                  disabled={nextTopicLocked}
                  title={nextTopicLocked ? 'Clear all 14 Core C chapters first' : undefined}
                  className="flex items-center justify-center gap-1.5 rounded bg-emerald-600 px-2.5 py-2 text-xs font-medium text-white hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500"
                >
                  <span>Next Topic</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <div className="flex items-center justify-center rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-2 font-mono text-[11px] text-emerald-300">
                  Track Complete
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Crash Note */}
        {(status === 'LOCKED_REWRITE' || status === 'PASS_SUBOPTIMAL') && (
          <form onSubmit={handleSaveNote} className="border-t border-zinc-800 pt-3">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Log Note
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="1-line note on what tripped you up..."
                className="flex-1 rounded border border-zinc-800 bg-[#090b0e] px-2 py-1 text-xs text-zinc-200 outline-none focus:border-zinc-600"
              />
              <button
                type="submit"
                disabled={!noteInput.trim()}
                className="rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-zinc-200 hover:bg-zinc-800 disabled:opacity-40"
              >
                Save
              </button>
            </div>
            {noteSaved && <span className="mt-1 block font-mono text-[10px] text-emerald-400">Saved.</span>}
          </form>
        )}
      </div>

      {/* Bottom Concept Clarification */}
      <div className="border-t border-white/10 bg-[#0a0a0a]/90 p-3 backdrop-blur-md">
        {selectedCode && (
          <div className="mb-1.5 truncate rounded border border-zinc-800 bg-[#090b0e] px-2 py-1 font-mono text-[10px] text-sky-300">
            Selected: {selectedCode}
          </div>
        )}
        {qaReply && (
          <div className="mb-2 max-h-28 overflow-y-auto rounded border border-zinc-800 bg-[#090b0e] p-2 text-[11px] leading-relaxed text-zinc-300">
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-zinc-500">
              <span>Clarification</span>
              <button
                type="button"
                onClick={() => setQaReply(null)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                dismiss
              </button>
            </div>
            <div className="whitespace-pre-wrap">{qaReply}</div>
          </div>
        )}
        <form onSubmit={handleAsk} className="flex gap-1.5">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about a concept or compiler message..."
            className="flex-1 rounded border border-zinc-800 bg-[#090b0e] px-2.5 py-1.5 text-xs text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-zinc-600"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="rounded border border-zinc-700 bg-[#181d27] px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
          >
            {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </button>
        </form>
      </div>
    </aside>
  );
}
