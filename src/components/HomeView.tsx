import { ArrowRight, Code2, Cpu, Terminal } from 'lucide-react';
import type { RecentWork } from '../types';

interface HomeViewProps {
  hasStarted: boolean;
  recentWork: RecentWork | null;
  compilerDetail: string;
  aiEnabled: boolean;
  onStartC: () => void;
  onResume: (recent: RecentWork) => void;
  onOpenAiSetup: () => void;
}

export function HomeView({
  hasStarted,
  recentWork,
  compilerDetail,
  aiEnabled,
  onStartC,
  onResume,
  onOpenAiSetup,
}: HomeViewProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0b0d11] text-zinc-100">
      {/* Top Minimal Header */}
      <header className="flex h-12 items-center justify-between border-b border-zinc-800 bg-[#0f1217] px-6">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-zinc-400" />
          <span className="text-sm font-semibold tracking-tight text-zinc-100">
            Engineering Code Workbench
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded border border-zinc-800 bg-[#0b0d11] px-2.5 py-1 font-mono text-[11px] text-zinc-400 sm:inline">
            cc: {compilerDetail}
          </span>
          <button
            type="button"
            onClick={onOpenAiSetup}
            className={`rounded border px-2.5 py-1 font-mono text-[11px] transition ${
              aiEnabled
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
            }`}
          >
            review: {aiEnabled ? 'gemini (connected)' : 'heuristic (connect key)'}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        {/* Top Section — Start Learning (Template Cards) */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h1 className="font-mono text-xs font-semibold uppercase tracking-widest text-zinc-400">
              Start Learning
            </h1>
            <span className="font-mono text-[11px] text-zinc-500">
              Select a language track
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Active Card: C Systems & Foundations */}
            <button
              type="button"
              onClick={onStartC}
              className="group flex flex-col justify-between rounded-lg border border-zinc-700 bg-[#12161e] p-5 text-left transition hover:border-zinc-500 hover:bg-[#161b25]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded border border-zinc-700 bg-[#0b0d11] px-2 py-0.5 font-mono text-[11px] text-zinc-200">
                    C11
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-zinc-100">
                  C Systems &amp; Foundations
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Learn C from zero through Kochan &amp; K&amp;R textbook drills, visual traces, and strict code review
                </p>
              </div>
              <div className="mt-5 border-t border-zinc-800 pt-3 font-mono text-[11px] text-emerald-400">
                14 Core Chapters (77+ Drills) → 3 Specialization Projects
              </div>
            </button>

            {/* Disabled Card: MicroPython Hardware */}
            <div className="flex cursor-not-allowed flex-col justify-between rounded-lg border border-zinc-800/80 bg-[#0d1015] p-5 opacity-55">
              <div>
                <div className="flex items-center justify-between">
                  <Cpu className="h-4 w-4 text-zinc-500" />
                  <span className="rounded border border-zinc-800 bg-[#090b0e] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Coming Soon
                  </span>
                </div>
                <h2 className="mt-4 text-base font-semibold text-zinc-300">
                  MicroPython Hardware
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                  GPIO, non-blocking timers, hardware interrupts, and embedded control
                </p>
              </div>
              <div className="mt-5 border-t border-zinc-800/70 pt-3 font-mono text-[11px] text-zinc-600">
                RP2040 / ESP32
              </div>
            </div>

            {/* Disabled Card: JavaScript / TypeScript */}
            <div className="flex cursor-not-allowed flex-col justify-between rounded-lg border border-zinc-800/80 bg-[#0d1015] p-5 opacity-55">
              <div>
                <div className="flex items-center justify-between">
                  <Code2 className="h-4 w-4 text-zinc-500" />
                  <span className="rounded border border-zinc-800 bg-[#090b0e] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Coming Soon
                  </span>
                </div>
                <h2 className="mt-4 text-base font-semibold text-zinc-300">
                  JavaScript / TypeScript
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                  Async telemetry pipelines, state loops, and type-safe interfaces
                </p>
              </div>
              <div className="mt-5 border-t border-zinc-800/70 pt-3 font-mono text-[11px] text-zinc-600">
                Node / Browser
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Section — Continue Where You Left Off */}
        <section className="mt-12">
          <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Continue Where You Left Off
          </h2>

          {hasStarted && recentWork ? (
            <div className="rounded-lg border border-zinc-800 bg-[#0f1217]">
              <div className="grid grid-cols-12 items-center gap-4 px-5 py-4">
                <div className="col-span-12 sm:col-span-4">
                  <div className="text-sm font-medium text-zinc-100">
                    {recentWork.trackTitle}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                    Topic {recentWork.topicOrder}: {recentWork.topicTitle} • Drill #{recentWork.variantIndex}
                  </div>
                </div>

                <div className="col-span-12 sm:col-span-6">
                  <div className="font-mono text-xs text-zinc-200">
                    {recentWork.nextAction}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                    Core progress: {recentWork.clearedCoreTopics}/{recentWork.totalCoreTopics || 14} chapters started · Last updated {recentWork.updatedAt}
                  </div>
                </div>

                <div className="col-span-12 flex justify-end sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => onResume(recentWork)}
                    className="flex items-center gap-1.5 rounded bg-zinc-100 px-4 py-1.5 text-xs font-semibold text-zinc-900 transition hover:bg-white"
                  >
                    <span>Resume</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-zinc-800 bg-[#0d1015] px-5 py-8 text-center font-mono text-xs text-zinc-500">
              Select C above to begin Topic 1, Drill #1.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
