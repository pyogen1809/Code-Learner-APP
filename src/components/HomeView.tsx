import { ArrowRight, Download, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { RecentWork } from '../types';
import { BinaryBackdrop } from './BinaryBackdrop';
import { RawBenchLogo } from './RawBenchLogo';

interface HomeViewProps {
  hasStarted: boolean;
  recentWork: RecentWork | null;
  compilerDetail: string;
  aiEnabled: boolean;
  onStartC: () => void;
  onResume: (recent: RecentWork) => void;
  onOpenAiSetup: () => void;
  onOpenTerms: () => void;
  onExportProgress: () => void;
  onImportProgress: (fileText: string) => void;
}

const COMING_SOON_TRACKS = [
  {
    tag: 'MICROPY',
    title: 'MicroPython',
    description: 'GPIO control, non-blocking timers, hardware interrupts, and PWM drives',
    footer: 'RP2040 / ESP32',
  },
  {
    tag: 'PY',
    title: 'Python',
    description: 'Data structures, file automation, CLI tooling, and clean problem solving',
    footer: 'Python 3',
  },
  {
    tag: 'JS / TS',
    title: 'JavaScript / TypeScript',
    description: 'Async telemetry pipelines, state loops, and type-safe interfaces',
    footer: 'Node / Browser',
  },
  {
    tag: 'HTML / CSS',
    title: 'HTML / CSS',
    description: 'Semantic document layout, Flexbox/Grid systems, and accessible UI structure',
    footer: 'Web Standards',
  },
  {
    tag: 'C++',
    title: 'C++',
    description: 'RAII memory ownership, templates, STL containers, and deterministic systems',
    footer: 'Modern C++20',
  },
  {
    tag: 'RUST',
    title: 'Rust',
    description: 'Ownership rules, borrowing, lifetimes, and zero-cost memory safety',
    footer: 'Cargo / Systems',
  },
  {
    tag: 'JAVA',
    title: 'Java',
    description: 'Interfaces, JVM concurrency, backend HTTP services, and clean OOP design',
    footer: 'JDK 21',
  },
  {
    tag: 'C#',
    title: 'C#',
    description: 'Type-safe .NET APIs, async/await workflows, LINQ, and engine scripting',
    footer: '.NET',
  },
];

export function HomeView({
  hasStarted,
  recentWork,
  compilerDetail,
  aiEnabled,
  onStartC,
  onResume,
  onOpenAiSetup,
  onOpenTerms,
  onExportProgress,
  onImportProgress,
}: HomeViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      onImportProgress(text);
      setSaveNotice('Progress restored from file.');
    } catch (err) {
      setSaveNotice(err instanceof Error ? err.message : 'Invalid save file.');
    }
    setTimeout(() => setSaveNotice(null), 3500);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#030303] text-[#e0e0e0]">
      <BinaryBackdrop subtle />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-white/10 bg-[#0a0a0a]/75 px-6 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <RawBenchLogo className="h-6 w-5 text-[#e0e0e0]" />
            <span className="text-sm font-bold tracking-wide text-[#e0e0e0]">
              The Raw Bench
            </span>
            <span className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-zinc-300">
              Beta
            </span>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300 sm:inline-flex">
            <img
              src="/mozzerella-logo.png"
              alt="Mozzerella"
              className="h-4 w-4 object-contain"
            />
            <span>Crafted by Mozzerella</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-400 sm:inline">
            cc: {compilerDetail}
          </span>
          <button
            type="button"
            onClick={onOpenAiSetup}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
              aiEnabled
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
                : 'border-white/15 bg-white/[0.05] text-zinc-200 hover:border-white/30 hover:bg-white/10'
            }`}
          >
            {aiEnabled ? 'review: gemini (connected)' : 'Connect Free Gemini API'}
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        {/* Top Section — Continue Where You Left Off & Portable Progress */}
        <section>
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300">
                Continue Where You Left Off
              </h1>
              <p className="mt-0.5 font-mono text-[10px] text-zinc-500">
                Progress autosaves in this browser. Export a save file anytime to move devices.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {saveNotice && (
                <span className="font-mono text-[11px] text-emerald-400">{saveNotice}</span>
              )}
              <button
                type="button"
                onClick={() => {
                  onExportProgress();
                  setSaveNotice('Save file downloaded.');
                  setTimeout(() => setSaveNotice(null), 3000);
                }}
                className="flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-white/25 hover:text-white"
              >
                <Download className="h-3 w-3" />
                <span>Export Save</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-white/25 hover:text-white"
              >
                <Upload className="h-3 w-3" />
                <span>Import Save</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {hasStarted && recentWork ? (
            <div className="rounded-lg border border-white/15 bg-[#0a0a0a]/80 backdrop-blur-md">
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
                    className="flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
                  >
                    <span>Resume</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-white/10 bg-[#0a0a0a]/60 px-5 py-5 text-center font-mono text-xs text-zinc-500 backdrop-blur-sm">
              Select C below to begin Topic 1, Drill #1.
            </div>
          )}
        </section>

        {/* Bottom Section — Start Learning (Template Cards) */}
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
              Start Learning
            </h2>
            <span className="font-mono text-[11px] text-zinc-500">
              Select a language track
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Active Card: C Systems & Foundations */}
            <button
              type="button"
              onClick={onStartC}
              className="group flex flex-col justify-between rounded-lg border border-white/20 bg-[#0f0f0f]/80 p-5 text-left backdrop-blur-md transition hover:border-white/40 hover:bg-[#141414]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded border border-white/20 bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    C11 · ACTIVE
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-white" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-zinc-100">
                  C Systems &amp; Foundations
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Learn C from zero through Kochan &amp; K&amp;R textbook drills, visual traces, and strict code review
                </p>
              </div>
              <div className="mt-5 border-t border-white/10 pt-3 font-mono text-[11px] text-emerald-400">
                14 Core Chapters (86+ Drills) → 3 Projects
              </div>
            </button>

            {/* Coming Soon Language Teaser Cards */}
            {COMING_SOON_TRACKS.map((track) => (
              <div
                key={track.title}
                className="flex cursor-not-allowed flex-col justify-between rounded-lg border border-white/[0.06] bg-[#0a0a0a]/60 p-5 opacity-55 backdrop-blur-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded border border-white/10 bg-black/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-500">
                      {track.tag}
                    </span>
                    <span className="rounded border border-white/10 bg-black/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      Coming Soon
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-zinc-300">{track.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                    {track.description}
                  </p>
                </div>
                <div className="mt-5 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-zinc-600">
                  {track.footer}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#080808]/90 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/mozzerella-logo.png"
              alt="Mozzerella"
              className="h-5 w-5 object-contain"
            />
            <span className="font-mono">
              Beta · Crafted by The Mozzerella Company · Copyright &copy; 2026 All Rights Reserved
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenTerms}
            className="font-mono underline decoration-zinc-700 underline-offset-2 hover:text-zinc-300"
          >
            Beta Terms &amp; License
          </button>
        </div>
      </footer>
    </div>
  );
}
