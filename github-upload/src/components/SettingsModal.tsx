import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { api, getStoredGeminiKey, setStoredGeminiKey } from '../api';

interface SettingsModalProps {
  compilerDetail: string;
  hasServerGeminiKey: boolean;
  onSaved: (serverKeyActive: boolean) => void;
  onClose: () => void;
}

export function SettingsModal({
  compilerDetail,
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
      const res = await api.saveGeminiKeyToEnv(clean);
      onSaved(res.hasServerGeminiKey);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save API key');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-[#0f1217] shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-200">
            AI Evaluator &amp; Compiler Setup
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-4">
          <div className="rounded border border-zinc-800 bg-[#090b0e] p-3 font-mono text-[11px]">
            <div className="text-zinc-400">Active C Compiler</div>
            <div className="mt-1 text-zinc-200">{compilerDetail}</div>
            {compilerDetail.includes('wandbox') && (
              <div className="mt-1.5 text-[10px] text-zinc-500">
                Tip: Install local GCC on Windows (e.g. <code className="text-zinc-300">winget install BrechtSanders.WinLibs.POSIX.UCRT</code>) for &lt;100ms offline compiles.
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] text-zinc-300">
              Gemini API Key (writes directly to .env.local)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasServerGeminiKey ? 'Connected via .env.local (paste to update)' : 'AIza...'}
              className="w-full rounded border border-zinc-800 bg-[#090b0e] px-3 py-1.5 font-mono text-xs text-zinc-100 outline-none focus:border-zinc-600"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Saves <code className="text-zinc-300">GEMINI_API_KEY</code> to <code className="text-zinc-300">.env.local</code> and switches immediately to live AI code review + dynamic drill generation.
            </p>
          </div>

          {error && <p className="font-mono text-xs text-rose-400">{error}</p>}

          <div className="flex justify-end gap-2">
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
              <span>Save to .env.local</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
