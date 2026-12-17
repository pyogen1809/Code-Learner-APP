import { Download, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { CrashNote } from '../types';

interface NotesModalProps {
  notes: CrashNote[];
  currentTaskId: number | null;
  currentTaskTitle: string;
  onAdd: (payload: { taskId?: number; taskTitle: string; note: string }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onClose: () => void;
}

export function NotesModal({
  notes,
  currentTaskId,
  currentTaskTitle,
  onAdd,
  onDelete,
  onClose,
}: NotesModalProps) {
  const [text, setText] = useState('');

  const handleExport = () => {
    const md = [
      '# The Raw Bench — Crash Notes (The Mozzerella Company)',
      '',
      ...notes.map((n) => `- **[${n.task_title}]** (${n.created_at}): ${n.note}`),
    ].join('\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crash_notes.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await onAdd({
      taskId: currentTaskId ?? undefined,
      taskTitle: currentTaskTitle,
      note: text.trim(),
    });
    setText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="flex max-h-[80vh] w-full max-w-xl flex-col rounded-xl border border-white/10 bg-[#0a0a0a] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-200">
            Persistent Crash Notes
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              disabled={notes.length === 0}
              className="flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
            >
              <Download className="h-3 w-3" />
              Export .md
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="border-b border-zinc-800 p-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Note for ${currentTaskTitle}...`}
              className="flex-1 rounded border border-zinc-800 bg-[#090b0e] px-2.5 py-1.5 text-xs text-zinc-200 outline-none focus:border-zinc-600"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="rounded bg-zinc-800 px-3 py-1.5 font-mono text-xs text-zinc-100 hover:bg-zinc-700 disabled:opacity-40"
            >
              Add
            </button>
          </div>
        </form>

        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {notes.length === 0 ? (
            <p className="py-6 text-center font-mono text-xs text-zinc-500">
              No crash notes recorded.
            </p>
          ) : (
            notes.map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-2 rounded border border-zinc-800 bg-[#090b0e] p-2.5"
              >
                <div>
                  <div className="font-mono text-[10px] text-zinc-500">
                    {n.task_title} · {n.created_at}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-200">{n.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(n.id)}
                  className="rounded p-1 text-zinc-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
