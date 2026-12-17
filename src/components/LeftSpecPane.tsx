import { ChevronDown, ChevronRight, HelpCircle, Loader2, Play, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api';
import type { RunResult, TaskData, TopicData } from '../types';
import { ConceptAnimator } from './ConceptAnimator';

interface LeftSpecPaneProps {
  topic: TopicData;
  task: TaskData;
  onRevealHint: () => void;
}

export function LeftSpecPane({ topic, task, onRevealHint }: LeftSpecPaneProps) {
  const [paneTab, setPaneTab] = useState<'brief' | 'lesson'>('brief');
  const [showTools, setShowTools] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const [prediction, setPrediction] = useState('');
  const [exampleRun, setExampleRun] = useState<RunResult | null>(null);
  const [runningExample, setRunningExample] = useState(false);

  useEffect(() => {
    setShowTools(false);
    setShowHowItWorks(false);
    setShowExample(false);
    setPrediction('');
    setExampleRun(null);
  }, [task.id]);

  useEffect(() => {
    setPaneTab('brief');
  }, [topic.id]);

  const hints = task.toolHints?.length
    ? task.toolHints
    : task.tools.map((label) => ({
        label,
        level: 'none' as const,
        what: null,
        how: null,
        where: null,
        shortRecall: null,
      }));

  const newTools = hints.filter((h) => h.level === 'full' && h.what);
  const stuckLevel = task.progress.stuckLevel ?? 0;

  const handleRunExample = async () => {
    if (!task.workedExample || runningExample) return;
    setRunningExample(true);
    try {
      const res = await api.runCode(task.workedExample.code, '');
      setExampleRun(res);
    } finally {
      setRunningExample(false);
    }
  };

  return (
    <aside className="flex h-full flex-col overflow-hidden border-b border-white/10 bg-[#080808]/90 backdrop-blur-md lg:w-[30%] lg:border-b-0 lg:border-r">
      {/* Compact Header */}
      <div className="border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            {topic.phase} · Ch.{topic.orderIndex} · Drill #{task.variantIndex}/{topic.tasks.length}
          </span>
          <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
            Attempt {task.progress.attempts} of 3
          </span>
        </div>
        <h1 className="mt-1 text-sm font-semibold text-zinc-100">{topic.title}</h1>
        <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
          {task.textbookRef ?? topic.textbookRef} — {task.title}
        </div>

        {/* 2-Tab Switcher: Brief vs Interactive Lesson/Animation */}
        <div className="mt-2.5 grid grid-cols-2 gap-1 rounded border border-white/10 bg-black/50 p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setPaneTab('brief')}
            className={`rounded py-1 transition ${
              paneTab === 'brief'
                ? 'bg-white font-semibold text-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Task Brief
          </button>
          <button
            type="button"
            onClick={() => setPaneTab('lesson')}
            className={`flex items-center justify-center gap-1 rounded py-1 transition ${
              paneTab === 'lesson'
                ? 'bg-white font-semibold text-black'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>Lesson &amp; Animate</span>
          </button>
        </div>
      </div>

      {paneTab === 'lesson' ? (
        <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
          <ConceptAnimator visual={topic.visual} />

          <section className="rounded border border-zinc-800 bg-[#090b0e] p-3">
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                Textbook Key Points
              </h2>
              <span className="font-mono text-[10px] text-zinc-500">{topic.textbookRef}</span>
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
              {topic.lessonSummary.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <button
            type="button"
            onClick={() => setPaneTab('brief')}
            className="w-full rounded border border-zinc-700 bg-[#141820] py-1.5 font-mono text-xs text-zinc-200 hover:bg-zinc-800"
          >
            Back to Task Brief →
          </button>
        </div>
      ) : (
        <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
          {task.variantIndex === 1 && (
            <button
              type="button"
              onClick={() => setPaneTab('lesson')}
              className="flex w-full items-center justify-between rounded border border-sky-500/25 bg-sky-500/5 px-2.5 py-1.5 font-mono text-[11px] text-sky-300 transition hover:border-sky-400/50 hover:bg-sky-500/10"
            >
              <span>New chapter: view step-by-step animation</span>
              <span>Open →</span>
            </button>
          )}
          {/* 1. One-Line Goal */}
        <section>
          <h2 className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
            Goal
          </h2>
          <p className="text-[13px] font-medium leading-snug text-zinc-100">{task.taskPrompt}</p>
        </section>

        {/* 2. Checkpoints */}
        {task.checkpoints && task.checkpoints.length > 0 && (
          <section className="rounded border border-zinc-800 bg-[#090b0e] p-2.5">
            <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Checkpoints
            </div>
            <ol className="space-y-1 text-[11px] text-zinc-300">
              {task.checkpoints.map((cp, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-[10px] text-zinc-500">{i + 1}.</span>
                  <span>{cp}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 3. Expected Output */}
        <section className="rounded border border-zinc-800 bg-[#090b0e] p-2.5 font-mono text-[11px]">
          <div className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
            Expected Output
          </div>
          <pre className="whitespace-pre-wrap text-emerald-400">
            {task.expectedOutputPreview}
          </pre>
        </section>

        {/* 4. Stuck Ladder ("I'm stuck" escalating button) */}
        <section className="border-t border-zinc-800/80 pt-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onRevealHint}
              disabled={stuckLevel >= 3}
              className="flex items-center gap-1.5 rounded border border-zinc-700 bg-[#141820] px-2.5 py-1 font-mono text-[11px] text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800 disabled:opacity-50"
            >
              <HelpCircle className="h-3 w-3 text-amber-400" />
              <span>
                {stuckLevel === 0
                  ? "I'm stuck (Hint 1/3)"
                  : stuckLevel < 3
                    ? `Next hint (${stuckLevel + 1}/3)`
                    : 'All 3 hints shown'}
              </span>
            </button>
            {stuckLevel > 0 && (
              <span className="font-mono text-[10px] text-zinc-500">
                level {stuckLevel}/3
              </span>
            )}
          </div>

          {stuckLevel > 0 && (
            <div className="mt-2 space-y-2 rounded border border-amber-500/25 bg-amber-500/5 p-2.5 text-[11px] text-zinc-200">
              {task.revealedHints.toolHint && (
                <div>
                  <span className="font-mono text-[10px] uppercase text-amber-400">
                    (a) Relevant Tool:{' '}
                  </span>
                  <span>{task.revealedHints.toolHint}</span>
                </div>
              )}
              {task.revealedHints.shapeHint && (
                <div className="border-t border-amber-500/15 pt-1.5">
                  <span className="font-mono text-[10px] uppercase text-amber-400">
                    (b) Solution Shape:{' '}
                  </span>
                  <span>{task.revealedHints.shapeHint}</span>
                </div>
              )}
              {task.revealedHints.partialSkeleton && (
                <div className="border-t border-amber-500/15 pt-1.5">
                  <div className="mb-1 font-mono text-[10px] uppercase text-amber-400">
                    (c) Partial Skeleton:
                  </div>
                  <pre className="overflow-x-auto rounded border border-zinc-800 bg-[#090b0e] p-2 font-mono text-[11px] text-zinc-200">
                    {task.revealedHints.partialSkeleton}
                  </pre>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 5. Collapsed "Tools" Accordion (with adaptive hover tooltips) */}
        <section className="border-t border-zinc-800/80 pt-2.5">
          <button
            type="button"
            onClick={() => setShowTools((v) => !v)}
            className="flex w-full items-center justify-between py-1 font-mono text-[11px] text-zinc-400 hover:text-zinc-200"
          >
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              {showTools ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              Tools ({hints.length})
            </span>
            <span className="text-[10px] text-zinc-600">
              {showTools ? 'hide' : 'expand'}
            </span>
          </button>

          {showTools && (
            <div className="mt-2 space-y-2">
              <div className="flex flex-wrap gap-1.5 rounded border border-zinc-800 bg-[#090b0e] p-2">
                {hints.map((hint, idx) => {
                  const hasTooltip =
                    (hint.level === 'full' && Boolean(hint.what)) ||
                    (hint.level === 'short' && Boolean(hint.shortRecall));
                  const isOpen = hasTooltip && hoveredIdx === idx;

                  return (
                    <div
                      key={idx}
                      className="relative"
                      onMouseEnter={() => hasTooltip && setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    >
                      <button
                        type="button"
                        onFocus={() => hasTooltip && setHoveredIdx(idx)}
                        onBlur={() => setHoveredIdx(null)}
                        className={`rounded border px-2 py-0.5 font-mono text-[11px] transition ${
                          hint.level === 'full'
                            ? 'border-sky-500/40 bg-sky-500/10 text-sky-200'
                            : hint.level === 'short'
                              ? 'border-zinc-700 bg-zinc-900 text-sky-300/80'
                              : 'cursor-default border-zinc-800 bg-[#0d1015] text-sky-300/80'
                        }`}
                      >
                        <span>{hint.label}</span>
                        {hint.level === 'full' && <span className="ml-1 text-[9px] text-sky-400">new</span>}
                        {hint.level === 'short' && <span className="ml-1 text-[9px] text-zinc-500">·</span>}
                      </button>

                      {isOpen && (
                        <div
                          role="tooltip"
                          className="absolute left-0 top-full z-30 mt-1.5 w-60 rounded-md border border-zinc-700 bg-[#141821] p-2.5 text-left shadow-xl"
                        >
                          {hint.level === 'full' ? (
                            <div className="space-y-1 text-[11px] leading-relaxed text-zinc-200">
                              <div className="font-mono text-[9px] font-semibold uppercase tracking-wider text-sky-400">
                                First Encounter
                              </div>
                              <p><strong>What:</strong> {hint.what}</p>
                              <p><strong>How:</strong> {hint.how}</p>
                              <p><strong>Where:</strong> {hint.where}</p>
                            </div>
                          ) : (
                            <p className="text-[11px] leading-relaxed text-zinc-200">
                              {hint.shortRecall}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {newTools.length > 0 && (
                <div className="space-y-1.5 rounded border border-sky-500/20 bg-sky-500/5 p-2 text-[11px] text-zinc-300">
                  {newTools.map((nt, i) => (
                    <div key={i}>
                      <code className="font-mono text-sky-300">{nt.label}</code> — {nt.how}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 6. Collapsed "How It Works" Accordion */}
        <section className="border-t border-zinc-800/80 pt-2">
          <button
            type="button"
            onClick={() => setShowHowItWorks((v) => !v)}
            className="flex w-full items-center justify-between py-1 font-mono text-[11px] text-zinc-400 hover:text-zinc-200"
          >
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              {showHowItWorks ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              How It Works
            </span>
            <span className="text-[10px] text-zinc-600">
              {showHowItWorks ? 'hide' : '2 sentences'}
            </span>
          </button>

          {showHowItWorks && (
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">{task.howItWorks}</p>
          )}
        </section>

        {/* 7. Tiny Worked Example (Drill #1 of each new topic only) */}
        {task.workedExample && (
          <section className="border-t border-zinc-800/80 pt-2">
            <button
              type="button"
              onClick={() => setShowExample((v) => !v)}
              className="flex w-full items-center justify-between py-1 font-mono text-[11px] text-sky-400/90 hover:text-sky-300"
            >
              <span className="flex items-center gap-1.5 uppercase tracking-wider">
                {showExample ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                Worked Example (Predict Output)
              </span>
              <span className="text-[10px] text-zinc-500">Drill #1 only</span>
            </button>

            {showExample && (
              <div className="mt-2 space-y-2 rounded border border-zinc-800 bg-[#090b0e] p-2.5">
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-zinc-200">
                  {task.workedExample.code}
                </pre>
                <p className="text-[11px] text-zinc-400">{task.workedExample.prompt}</p>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={prediction}
                    onChange={(e) => setPrediction(e.target.value)}
                    placeholder="Your predicted output..."
                    className="flex-1 rounded border border-zinc-800 bg-[#0d1015] px-2 py-1 font-mono text-[11px] text-zinc-200 outline-none focus:border-zinc-600"
                  />
                  <button
                    type="button"
                    onClick={handleRunExample}
                    disabled={runningExample}
                    className="flex items-center gap-1 rounded border border-zinc-700 bg-[#141820] px-2.5 py-1 font-mono text-[11px] text-zinc-200 hover:bg-zinc-800"
                  >
                    {runningExample ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />}
                    Run Example
                  </button>
                </div>
                {exampleRun && (
                  <div className="rounded border border-zinc-800 bg-[#0d1015] p-2 font-mono text-[11px]">
                    <div className="text-zinc-400">
                      Actual stdout:{' '}
                      <span className="text-emerald-400">
                        {exampleRun.stdout ? JSON.stringify(exampleRun.stdout) : '(empty)'}
                      </span>{' '}
                      · exit={exampleRun.exitCode}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
      )}
    </aside>
  );
}
