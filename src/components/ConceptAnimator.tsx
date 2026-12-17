import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ConceptVisual } from '../types';

interface ConceptAnimatorProps {
  visual: ConceptVisual;
}

export function ConceptAnimator({ visual }: ConceptAnimatorProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const frames = visual.frames;
  const total = frames.length;
  const frame = frames[Math.min(stepIndex, Math.max(0, total - 1))];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [visual.title]);

  useEffect(() => {
    if (!playing || total <= 1) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= total) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [playing, total]);

  if (!frame) return null;

  const codeLines = visual.codeSnippet.split('\n');

  return (
    <div className="space-y-3 rounded border border-zinc-800 bg-[#090b0e] p-3">
      {/* Header + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-400">
            Interactive Trace · {visual.mode}
          </div>
          <h3 className="truncate text-xs font-semibold text-zinc-100">{visual.title}</h3>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Reset animation"
            onClick={() => {
              setPlaying(false);
              setStepIndex(0);
            }}
            className="rounded border border-zinc-800 bg-[#141820] p-1 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
          <button
            type="button"
            title="Previous step"
            disabled={stepIndex <= 0}
            onClick={() => {
              setPlaying(false);
              setStepIndex((s) => Math.max(0, s - 1));
            }}
            className="rounded border border-zinc-800 bg-[#141820] p-1 text-zinc-300 hover:border-zinc-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!playing && stepIndex >= total - 1) setStepIndex(0);
              setPlaying((p) => !p);
            }}
            className="flex items-center gap-1 rounded border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-sky-200 hover:bg-sky-500/25"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{playing ? 'Pause' : 'Animate'}</span>
          </button>
          <button
            type="button"
            title="Next step"
            disabled={stepIndex >= total - 1}
            onClick={() => {
              setPlaying(false);
              setStepIndex((s) => Math.min(total - 1, s + 1));
            }}
            className="rounded border border-zinc-800 bg-[#141820] p-1 text-zinc-300 hover:border-zinc-700 disabled:opacity-40"
          >
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Step Indicator Dots + Flow Stage */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {frames.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Jump to step ${i + 1}`}
              onClick={() => {
                setPlaying(false);
                setStepIndex(i);
              }}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIndex
                  ? 'w-5 bg-sky-400'
                  : i < stepIndex
                    ? 'w-2 bg-sky-500/40'
                    : 'w-2 bg-zinc-700 hover:bg-zinc-600'
              }`}
            />
          ))}
        </div>
        <span className="font-mono text-[10px] text-zinc-400">
          {frame.flowStage ? `${frame.flowStage} · ` : ''}
          Step {stepIndex + 1}/{total}
        </span>
      </div>

      {/* Synchronized Code Trace */}
      <div className="overflow-x-auto rounded border border-zinc-800/90 bg-[#0d1015] py-1.5 font-mono text-[11px]">
        {codeLines.map((line, idx) => {
          const lineNum = idx + 1;
          const active = lineNum === frame.activeLine;
          return (
            <div
              key={idx}
              className={`flex items-center gap-2 px-2 py-0.5 transition-colors duration-200 ${
                active
                  ? 'border-l-2 border-sky-400 bg-sky-500/15 text-zinc-100'
                  : 'border-l-2 border-transparent text-zinc-400'
              }`}
            >
              <span className="w-4 shrink-0 select-none text-right text-[10px] text-zinc-600">
                {active ? '▶' : lineNum}
              </span>
              <span className="whitespace-pre">{line || ' '}</span>
            </div>
          );
        })}
      </div>

      {/* Live Visual Machine State */}
      {frame.memory && frame.memory.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Memory State
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {frame.memory.map((cell, idx) => (
              <div
                key={idx}
                className={`rounded border p-2 font-mono text-[11px] transition-all duration-300 ${
                  cell.freed
                    ? 'border-rose-500/40 bg-rose-950/20 text-rose-300'
                    : cell.changed
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                      : 'border-zinc-800 bg-[#0d1015] text-zinc-300'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-zinc-500">
                  <span>{cell.type}</span>
                  {cell.address && <span>{cell.address}</span>}
                </div>
                <div className="mt-0.5 flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-zinc-100">{cell.name}</span>
                  <span className={cell.freed ? 'line-through text-rose-400' : 'text-sky-300'}>
                    {cell.value}
                  </span>
                </div>
                {cell.pointsTo && (
                  <div className="mt-1 rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] text-sky-300">
                    points to -&gt; {cell.pointsTo}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contiguous Array / C-String Memory Strip */}
      {frame.arrayCells && frame.arrayCells.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Contiguous Array / Buffer Slots
          </div>
          <div className="flex flex-wrap gap-1">
            {frame.arrayCells.map((slot, idx) => {
              const cls =
                slot.highlight === 'null'
                  ? 'border-rose-500/50 bg-rose-500/10 text-rose-300'
                  : slot.highlight === 'write'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 scale-[1.03]'
                    : slot.active || slot.highlight === 'read'
                      ? 'border-sky-400/70 bg-sky-500/15 text-sky-200 scale-[1.03]'
                      : 'border-zinc-800 bg-[#0d1015] text-zinc-300';
              return (
                <div
                  key={idx}
                  className={`min-w-[46px] rounded border px-2 py-1 text-center font-mono transition-all duration-300 ${cls}`}
                >
                  <div className="text-[9px] text-zinc-500">{slot.index}</div>
                  <div className="text-[11px] font-semibold">{slot.value}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bitwise 8-Bit Register View */}
      {frame.bits && frame.bits.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Binary Bit Register (MSB b7 -&gt; LSB b0)
          </div>
          <div className="space-y-1.5">
            {frame.bits.map((row, rIdx) => (
              <div key={rIdx} className="rounded border border-zinc-800 bg-[#0d1015] p-2">
                <div className="mb-1 font-mono text-[10px] text-zinc-400">{row.label}</div>
                <div className="grid grid-cols-8 gap-1 font-mono text-[11px]">
                  {row.bits.split('').map((b, bIdx) => {
                    const flagged = row.highlightMask?.[bIdx] === '1';
                    return (
                      <div
                        key={bIdx}
                        className={`rounded border py-0.5 text-center transition-all duration-300 ${
                          flagged
                            ? 'border-amber-400/70 bg-amber-500/20 font-bold text-amber-200'
                            : b === '1'
                              ? 'border-sky-500/40 bg-sky-500/10 text-sky-200'
                              : 'border-zinc-800 bg-[#090b0e] text-zinc-500'
                        }`}
                      >
                        <div className="text-[8px] text-zinc-600">b{row.bits.length - 1 - bIdx}</div>
                        <div>{b}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Closed-Loop PID Step Response Bar */}
      {frame.pidState && (
        <div className="space-y-2 rounded border border-zinc-800 bg-[#0d1015] p-2.5 font-mono text-[11px]">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>Tick #{frame.pidState.tick}</span>
            <span>
              sp={frame.pidState.setpoint.toFixed(1)} · pv={frame.pidState.pv.toFixed(1)}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded bg-zinc-900">
            <div
              className="h-full bg-emerald-400 transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, (frame.pidState.pv / frame.pidState.setpoint) * 100))}%`,
              }}
            />
          </div>
          <div className="grid grid-cols-4 gap-1 text-center text-[10px]">
            <div className="rounded border border-zinc-800 bg-[#090b0e] py-1">
              <div className="text-zinc-500">P</div>
              <div className="text-sky-300">{frame.pidState.p.toFixed(1)}</div>
            </div>
            <div className="rounded border border-zinc-800 bg-[#090b0e] py-1">
              <div className="text-zinc-500">I</div>
              <div className="text-amber-300">{frame.pidState.i.toFixed(1)}</div>
            </div>
            <div className="rounded border border-zinc-800 bg-[#090b0e] py-1">
              <div className="text-zinc-500">D</div>
              <div className="text-rose-300">{frame.pidState.d.toFixed(1)}</div>
            </div>
            <div className="rounded border border-emerald-500/30 bg-emerald-500/10 py-1">
              <div className="text-zinc-400">u</div>
              <div className="text-emerald-300">{frame.pidState.output.toFixed(1)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Stdout Stream */}
      {frame.stdout !== undefined && frame.stdout !== '' && (
        <div className="rounded border border-zinc-800 bg-black/50 px-2.5 py-1.5 font-mono text-[11px]">
          <span className="mr-2 text-[10px] uppercase text-zinc-500">stdout:</span>
          <span className="whitespace-pre-wrap text-emerald-400">{frame.stdout}</span>
        </div>
      )}

      {/* Frame Caption */}
      <p className="rounded border border-sky-500/20 bg-sky-500/5 px-2.5 py-2 text-[11px] leading-relaxed text-zinc-200">
        {frame.caption}
      </p>
    </div>
  );
}
