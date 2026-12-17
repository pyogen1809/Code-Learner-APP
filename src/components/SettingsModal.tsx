import { ExternalLink, KeyRound, Loader2, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { api, getStoredGeminiKey, setStoredGeminiKey } from '../api';

interface SettingsModalProps {
  compilerDetail: string;
  isVercel: boolean;
  hasServerGeminiKey: boolean;
  onSaved: (serverKeyActive: boolean) => void;
  onClose: () => void;
}

export function SettingsModal({
  compilerDetail,
  isVercel,
  hasServerGeminiKey,
  onSaved,
  onClose,
}: SettingsModalProps) {
  const [apiKey, setApiKey] = useState(() => getStoredGeminiKey());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const clean = apiKey.trim();
      setStoredGeminiKey(clean);
      const res = await api.saveGeminiKey(clean);
      onSaved(res.hasServerGeminiKey);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save API key');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    setSaving(true);
    setError('');
    try {
      setApiKey('');
      setStoredGeminiKey('');
      const res = await api.saveGeminiKey('');
      onSaved(res.hasServerGeminiKey);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear API key');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#0a0a0a] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-3.5 w-3.5 text-sky-400" />
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Free AI Evaluator &amp; Compiler Setup
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-4">
          {/* Quick 3-Step Free Gemini Setup */}
          <div className="rounded border border-sky-500/25 bg-sky-500/5 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-sky-300">
                Connect Free Gemini API Key ($0)
              </span>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <span>Get Free Key</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
            <ol className="mt-2 space-y-1 text-[11px] leading-relaxed text-zinc-300">
              <li>1. Click <strong className="text-zinc-100">Get Free Key</strong> (signs in with any Google account, no card needed).</li>
              <li>2. Click <strong className="text-zinc-100">Create API Key</strong> and copy the <code className="text-sky-300">AIza...</code> key.</li>
              <li>3. Paste it below — unlocks live AI code review, Q&amp;A, and custom drills.</li>
            </ol>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] text-zinc-300">
              Your Gemini API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasServerGeminiKey ? 'Server key active (optional override: AIza...)' : 'Paste AIza... key here'}
              className="w-full rounded border border-zinc-800 bg-[#090b0e] px-3 py-1.5 font-mono text-xs text-zinc-100 outline-none focus:border-sky-500/60"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500">
              {isVercel
                ? 'Stored privately in your own browser (localStorage) — never shared with other users and $0 cost to the host.'
                : 'Stored in your browser and saved to .env.local for local sessions.'}
            </p>
          </div>

          <div className="rounded border border-zinc-800 bg-[#090b0e] p-2.5 font-mono text-[11px]">
            <div className="text-zinc-400">Active C Compiler</div>
            <div className="mt-0.5 text-zinc-200">{compilerDetail}</div>
          </div>

          {error && <p className="font-mono text-xs text-rose-400">{error}</p>}

          <div className="flex items-center justify-between gap-2">
            {getStoredGeminiKey() ? (
              <button
                type="button"
                onClick={handleClear}
                disabled={saving}
                className="flex items-center gap-1 rounded border border-zinc-800 px-2.5 py-1.5 font-mono text-[11px] text-zinc-400 hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-50"
              >
                <Trash2 className="h-3 w-3" />
                <span>Disconnect</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-1.5 rounded bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-white disabled:opacity-50"
              >
                {saving && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>{isVercel ? 'Save Key' : 'Save & Connect'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
