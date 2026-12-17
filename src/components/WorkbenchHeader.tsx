import { FileText, Settings } from 'lucide-react';
import type { TopicData } from '../types';
import { RawBenchLogo } from './RawBenchLogo';

interface WorkbenchHeaderProps {
  topics: TopicData[];
  activeTopicIndex: number;
  activeTaskIndex: number;
  specializationUnlocked: boolean;
  onGoHome: () => void;
  onSelectTopic: (topicIdx: number) => void;
  onSelectDrill: (taskIdx: number) => void;
  compilerDetail: string;
  aiEnabled: boolean;
  notesCount: number;
  onOpenNotes: () => void;
  onOpenAiSetup: () => void;
}

export function WorkbenchHeader({
  topics,
  activeTopicIndex,
  activeTaskIndex,
  specializationUnlocked,
  onGoHome,
  onSelectTopic,
  onSelectDrill,
  compilerDetail,
  aiEnabled,
  notesCount,
  onOpenNotes,
  onOpenAiSetup,
}: WorkbenchHeaderProps) {
  const coreTopics = topics.filter((t) => t.phase === 'Core C');
  const clearedCore = coreTopics.filter((t) => t.cleared).length;
  const activeTopic = topics[activeTopicIndex];

  return (
    <header className="relative z-10 flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#0a0a0a]/85 px-3 text-xs backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onGoHome}
          title="Back to Home"
          className="flex shrink-0 items-center gap-2 rounded px-1.5 py-1 text-left transition hover:bg-white/[0.06]"
        >
          <RawBenchLogo className="h-5 w-4 text-[#e0e0e0]" />
          <span className="font-bold tracking-tight text-[#e0e0e0]">
            The Raw Bench
          </span>
          <span className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] text-zinc-300 md:inline-flex">
            <img src="/mozzerella-logo.png" alt="Mozzerella" className="h-3.5 w-3.5 object-contain" />
            <span>Beta · Mozzerella</span>
          </span>
        </button>

        <span className="text-zinc-700">/</span>

        <select
          aria-label="Select topic"
          value={activeTopicIndex}
          onChange={(e) => onSelectTopic(Number(e.target.value))}
          className="max-w-[260px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-[11px] text-zinc-200 outline-none focus:border-white/30"
        >
          <optgroup label={`Core C (${clearedCore}/${coreTopics.length} cleared)`}>
            {topics
              .map((tp, idx) => ({ tp, idx }))
              .filter(({ tp }) => tp.phase === 'Core C')
              .map(({ tp, idx }) => (
                <option key={tp.id} value={idx}>
                  {tp.cleared ? '[CLR]' : '[   ]'} {String(tp.orderIndex).padStart(2, '0')}. {tp.title}
                </option>
              ))}
          </optgroup>
          <optgroup
            label={
              specializationUnlocked
                ? 'Specialization Mode (Unlocked)'
                : `Specialization Mode (Clear Core C 1-${coreTopics.length} to unlock)`
            }
          >
            {topics
              .map((tp, idx) => ({ tp, idx }))
              .filter(({ tp }) => tp.phase === 'Specialization')
              .map(({ tp, idx }) => (
                <option key={tp.id} value={idx} disabled={tp.locked}>
                  {tp.locked ? '[LOCK]' : tp.cleared ? '[CLR]' : '[   ]'} {tp.title}
                </option>
              ))}
          </optgroup>
        </select>

        {activeTopic && activeTopic.tasks.length > 1 && (
          <select
            aria-label="Select practice drill"
            value={activeTaskIndex}
            onChange={(e) => onSelectDrill(Number(e.target.value))}
            className="max-w-[230px] rounded border border-zinc-800 bg-[#0b0d11] px-2 py-1 font-mono text-[11px] text-zinc-300 outline-none focus:border-zinc-600"
          >
            {activeTopic.tasks.map((tk, idx) => {
              const done = tk.progress.status === 'PASS_OPTIMAL' || tk.progress.status === 'PASS_SUBOPTIMAL';
              return (
                <option key={tk.id} value={idx}>
                  {done ? '[✓]' : '[ ]'} #{tk.variantIndex}/{activeTopic.tasks.length}: {tk.title}
                </option>
              );
            })}
          </select>
        )}

        <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
          Core: {clearedCore}/{coreTopics.length}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          title={compilerDetail}
          className="hidden max-w-[200px] truncate rounded border border-zinc-800 bg-[#0b0d11] px-2 py-1 font-mono text-[11px] text-zinc-400 xl:inline"
        >
          cc: {compilerDetail}
        </span>

        <button
          type="button"
          onClick={onOpenAiSetup}
          title="Click to configure Gemini API key in .env.local"
          className={`rounded border px-2 py-1 font-mono text-[11px] transition ${
            aiEnabled
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
          }`}
        >
          review: {aiEnabled ? 'gemini' : 'heuristic'}
        </button>

        <button
          type="button"
          onClick={onOpenNotes}
          className="flex items-center gap-1.5 rounded border border-zinc-800 bg-[#141820] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-zinc-700 hover:text-zinc-100"
        >
          <FileText className="h-3.5 w-3.5 text-zinc-400" />
          <span>Notes ({notesCount})</span>
        </button>

        <button
          type="button"
          onClick={onOpenAiSetup}
          title="Environment & Compiler Settings"
          className="rounded border border-zinc-800 bg-[#141820] p-1.5 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
