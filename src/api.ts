import type { GlossaryEntry, RawChallenge, RawTopic } from './store';
import type { EvaluationOutcome, RunResult, TestCase, TrackSummary } from './types';

const GEMINI_KEY_STORAGE = 'workbench_gemini_api_key';

export function getStoredGeminiKey(): string {
  return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
}

export function setStoredGeminiKey(key: string): void {
  if (key.trim()) {
    localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
  } else {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const key = getStoredGeminiKey();
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (key) {
    headers.set('x-gemini-key', key);
  }
  const res = await fetch(url, { ...init, headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: (refresh = false) =>
    apiFetch<{
      ok: boolean;
      isVercel: boolean;
      compiler: { backend: string; detail: string };
      hasServerGeminiKey: boolean;
    }>(`/api/health${refresh ? '?refresh=1' : ''}`),

  saveGeminiKey: (apiKey: string) =>
    apiFetch<{ ok: boolean; wroteEnvFile: boolean; hasServerGeminiKey: boolean }>(
      '/api/settings/gemini-key',
      {
        method: 'POST',
        body: JSON.stringify({ apiKey }),
      }
    ),

  getCurriculum: () =>
    apiFetch<{
      track: TrackSummary;
      topics: RawTopic[];
      glossary: GlossaryEntry[];
    }>('/api/curriculum'),

  runCode: (code: string, stdin: string) =>
    apiFetch<RunResult>('/api/run', {
      method: 'POST',
      body: JSON.stringify({ code, stdin }),
    }),

  submitCode: (payload: {
    topicOrderIndex: number;
    title: string;
    taskPrompt: string;
    testCases: TestCase[];
    workingSolution: string;
    optimalSolution: string;
    optimalRationale: string;
    progress: { status: string; attempts: number; optimizeAttempts: number };
    code: string;
  }) =>
    apiFetch<{ outcome: EvaluationOutcome; matchedTools: string[] }>('/api/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  practiceAnother: (payload: {
    orderIndex: number;
    topicTitle: string;
    howItWorks: string;
    tools: string[];
    variantIndex: number;
  }) =>
    apiFetch<{ challenge: RawChallenge }>('/api/practice', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  askConcept: (payload: {
    title: string;
    howItWorks: string;
    question: string;
    selectedCode?: string;
  }) =>
    apiFetch<{ answer: string }>('/api/ask', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
