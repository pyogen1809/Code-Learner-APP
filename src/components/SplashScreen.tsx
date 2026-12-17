import { ArrowRight } from 'lucide-react';
import { BinaryBackdrop } from './BinaryBackdrop';
import { RawBenchLogo } from './RawBenchLogo';

interface SplashScreenProps {
  onContinue: () => void;
  onOpenTerms: () => void;
}

export function SplashScreen({ onContinue, onOpenTerms }: SplashScreenProps) {
  return (
    <div className="relative h-screen w-full snap-y snap-mandatory overflow-y-auto bg-[#030303] text-[#e0e0e0]">
      <BinaryBackdrop />

      {/* Section 1: Quotidian-Spaced First Page Splash (100vh) */}
      <section className="relative z-10 flex min-h-screen w-full snap-start flex-col items-center justify-between px-6 py-10">
        {/* Top balance spacer so center lockup stays dead-center */}
        <div className="h-10 shrink-0 sm:h-16" aria-hidden="true" />

        {/* Dead-Center Hero Lockup matching Quotidian Vault Website spacing */}
        <div className="flex w-full max-w-5xl flex-col items-center text-center">
          <RawBenchLogo className="mb-4 h-[74px] w-[64px] text-[#e0e0e0]" />

          {/* Mathematically centered title with side Beta pill outside center width on sm+ */}
          <div className="relative inline-flex items-center justify-center">
            <h1 className="text-4xl font-extrabold tracking-[-0.02em] text-[#e0e0e0] drop-shadow-[0_4px_24px_rgba(0,0,0,0.4)] sm:text-[3.5rem] sm:leading-none">
              The Raw Bench
            </h1>
            <span className="ml-3 rounded border border-white/15 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-300 sm:absolute sm:left-full sm:ml-4">
              Beta
            </span>
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.34em] text-[#888888] sm:text-sm">
            Crafted by The Mozzerella Company
          </p>
        </div>

        {/* Bottom Action Dock: Beta notice + Continue button + Terms line */}
        <div className="flex w-full max-w-xl flex-col items-center pb-4 text-center">
          <p className="mb-4 text-[11px] leading-relaxed text-zinc-400">
            This is a <strong className="text-zinc-200">Beta version</strong> released for{' '}
            <strong className="text-zinc-200">Beta testing</strong>. Learn code by doing—bare tool
            lookups, real compilation, and visual traces.
          </p>

          <button
            type="button"
            onClick={onContinue}
            className="inline-flex min-w-[220px] items-center justify-center gap-3 rounded-full border border-white/25 bg-white px-9 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-black shadow-[0_0_40px_rgba(255,255,255,0.12)] transition hover:scale-[1.02] hover:bg-zinc-200"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
            By continuing, you agree to the{' '}
            <button
              type="button"
              onClick={onOpenTerms}
              className="underline decoration-zinc-600 underline-offset-2 transition hover:text-zinc-300"
            >
              Terms &amp; Conditions and No-Copy Beta License
            </button>
            .
          </p>
        </div>
      </section>

      {/* Section 2: Next Scroll — Mozzerella Emblem, Proprietary Beta Attribution & License */}
      <section
        id="mozzerella-scroll-section"
        className="relative z-10 flex min-h-screen w-full snap-start flex-col items-center justify-center border-t border-white/[0.06] bg-[#060606]/90 px-6 text-center backdrop-blur-sm"
      >
        <img
          src="/mozzerella-logo.png"
          alt="The Mozzerella Company emblem"
          className="mb-6 h-24 w-24 object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
        />

        <p className="text-xs font-semibold uppercase tracking-[0.34em] text-zinc-300 sm:text-sm">
          Beta · Crafted by The Mozzerella Company
        </p>

        <p className="mt-4 max-w-lg text-xs leading-relaxed text-zinc-400">
          The Raw Bench is an original educational engineering environment built for active recall
          and live Beta testing. Proprietary source code, curriculum, visualizers, and UI designs
          may not be copied or redistributed.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-black transition hover:bg-zinc-200"
          >
            <span>Enter Workbench</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenTerms}
            className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-300 transition hover:border-white/30 hover:text-white"
          >
            Terms &amp; License
          </button>
        </div>

        <p className="mt-12 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-600">
          Copyright &copy; 2026 The Mozzerella Company · All Rights Reserved
        </p>
      </section>
    </div>
  );
}
