import { X } from 'lucide-react';

interface TermsModalProps {
  onClose: () => void;
}

export function TermsModal({ onClose }: TermsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0d11] text-zinc-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 bg-[#0f1217] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">
              Terms &amp; Conditions, Beta Notice &amp; Proprietary License
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
              The Raw Bench (Public Beta) · The Mozzerella Company
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-800 bg-[#141820] p-1.5 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-6 py-5 text-xs leading-relaxed text-zinc-300">
          <div className="rounded border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
            <strong>BETA TESTING NOTICE:</strong> The Raw Bench is an experimental{' '}
            <strong>Beta version</strong> released strictly for <strong>Beta testing</strong> and
            evaluation. Features, curriculum tasks, compiler availability, and save formats may
            change, break, or reset without prior notice.
          </div>

          <section>
            <h3 className="mb-1 text-sm font-semibold text-zinc-100">
              1. Acceptance of Terms
            </h3>
            <p>
              By clicking &ldquo;Continue&rdquo;, accessing The Raw Bench website, or running
              any code or drills inside this application (the &ldquo;Software&rdquo;), you agree to
              be legally bound by these Terms and Conditions (&ldquo;Terms&rdquo;). If you do not
              agree to all of these Terms, do not access or use the Software.
            </p>
          </section>

          <section>
            <h3 className="mb-1 text-sm font-semibold text-zinc-100">
              2. Proprietary Rights &amp; Strict No-Copy License
            </h3>
            <p>
              All right, title, and interest in and to The Raw Bench—including its source
              code, active-recall methodology, drill curriculum, interactive trace animations, UI/UX
              layout, visual assets, and branding—are and remain the sole and exclusive property of{' '}
              <strong>The Mozzerella Company</strong>.
            </p>
            <p className="mt-1.5">
              You are granted a limited, personal, non-exclusive, non-transferable, revocable
              permission to use this Beta Software solely for personal educational learning and Beta
              testing. You may <strong>NOT</strong> copy, clone, scrape, republish, redistribute,
              sublicense, sell, commercially exploit, reverse-engineer, or create derivative or
              competing products from any portion of this Software without prior written
              authorization from The Mozzerella Company.
            </p>
            <p className="mt-1.5 font-mono text-[11px] text-zinc-400">
              Copyright &copy; 2026 The Mozzerella Company. All rights reserved.
            </p>
          </section>

          <section>
            <h3 className="mb-1 text-sm font-semibold text-zinc-100">
              3. Beta Data Storage, Compiler Sandbox &amp; Optional AI Keys
            </h3>
            <p>
              Learning progress is stored locally inside your browser (<code>localStorage</code>).
              We make no guarantee against browser cache clears or format updates during Beta
              testing; use &ldquo;Export Save&rdquo; to back up your own progress.
            </p>
            <p className="mt-1.5">
              Remote code execution and optional AI code review may rely on third-party APIs
              (such as Wandbox or user-supplied Google Gemini API keys). You are solely responsible
              for complying with third-party provider terms and for safeguarding any API key you
              choose to enter. Do not submit sensitive, confidential, or proprietary code.
            </p>
          </section>

          <section>
            <h3 className="mb-1 text-sm font-semibold text-zinc-100">
              4. Prohibited &amp; High-Risk Uses
            </h3>
            <p>
              You agree not to submit malicious payloads, denial-of-service loops, exploit scripts,
              or unlawful content to the compiler endpoint, and not to rely on the Software for
              mission-critical, life-support, medical, financial, or safety-critical production
              systems.
            </p>
          </section>

          <section>
            <h3 className="mb-1 text-sm font-semibold text-zinc-100">
              5. Disclaimer of Warranties (&ldquo;AS-IS&rdquo;)
            </h3>
            <p className="uppercase text-zinc-400">
              BECAUSE THIS BETA SOFTWARE IS PROVIDED FREE OF CHARGE FOR TESTING PURPOSES, IT IS
              DELIVERED &ldquo;AS-IS&rdquo; AND &ldquo;AS-AVAILABLE&rdquo;. TO THE MAXIMUM EXTENT
              PERMITTED BY APPLICABLE LAW, THE MOZZERELLA COMPANY DISCLAIMS ALL WARRANTIES, EXPRESS,
              IMPLIED, OR STATUTORY, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE,
              ACCURACY OF CURRICULUM OR AI OUTPUTS, NON-INFRINGEMENT, AND UNINTERRUPTED AVAILABILITY.
            </p>
          </section>

          <section>
            <h3 className="mb-1 text-sm font-semibold text-zinc-100">
              6. Limitation of Liability &amp; Indemnification
            </h3>
            <p className="uppercase text-zinc-400">
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL THE MOZZERELLA
              COMPANY OR ITS CREATORS BE LIABLE FOR ANY CLAIM, DAMAGES, LOST DATA, LOST PROGRESS,
              THIRD-PARTY API CHARGES, SYSTEM ISSUES, OR OTHER LIABILITY ARISING OUT OF OR IN
              CONNECTION WITH THIS BETA SOFTWARE OR WEBSITE. YOU AGREE TO INDEMNIFY AND HOLD
              HARMLESS THE MOZZERELLA COMPANY FROM ANY CLAIMS RESULTING FROM YOUR USE OR MISUSE OF
              THE SOFTWARE.
            </p>
          </section>

          <section>
            <h3 className="mb-1 text-sm font-semibold text-zinc-100">
              7. Governing Law &amp; Contact
            </h3>
            <p>
              &ldquo;The Mozzerella Company&rdquo; is an unregistered trade name used for branding
              and software distribution. These Terms are governed by the laws of India, with
              exclusive jurisdiction in Surat, Gujarat, India. Contact:{' '}
              <span className="font-mono text-zinc-200">mozzerellaofficial@gmail.com</span>
            </p>
          </section>
        </div>

        <div className="flex justify-end border-t border-zinc-800 bg-[#0f1217] px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded bg-zinc-100 px-4 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
