import type {
  CrashNote,
  EvaluationOutcome,
  RecentWork,
  RunResult,
  TaskData,
  TopicData,
  TrackSummary,
} from './types';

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
      compiler: { backend: string; detail: string };
      hasServerGeminiKey: boolean;
    }>(`/api/health${refresh ? '?refresh=1' : ''}`),

  saveGeminiKeyToEnv: (apiKey: string) =>
    apiFetch<{ ok: boolean; hasServerGeminiKey: boolean }>('/api/settings/gemini-key', {
      method: 'POST',
      body: JSON.stringify({ apiKey }),
    }),

  getHome: () =>
    apiFetch<{
      track: TrackSummary | null;
      hasStarted: boolean;
      recentWork: RecentWork | null;
    }>('/api/home'),

  listTracks: () => apiFetch<{ tracks: TrackSummary[] }>('/api/tracks'),

  getTrack: (trackId: number) =>
    apiFetch<{
      track: TrackSummary;
      topics: TopicData[];
      specializationUnlocked: boolean;
    }>(`/api/tracks/${trackId}`),

  practiceAnother: (topicId: number) =>
    apiFetch<{ task: TaskData }>(`/api/topics/${topicId}/practice`, { method: 'POST' }),

  revealNextHint: (taskId: number) =>
    apiFetch<{ task: TaskData }>(`/api/tasks/${taskId}/stuck`, { method: 'POST' }),

  runExample: (taskId: number) =>
    apiFetch<RunResult>(`/api/tasks/${taskId}/run-example`, { method: 'POST' }),

  saveDraft: (taskId: number, code: string) =>
    apiFetch<{ ok: boolean }>(`/api/tasks/${taskId}/draft`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  runCode: (taskId: number, code: string, stdin: string) =>
    apiFetch<RunResult>(`/api/tasks/${taskId}/run`, {
      method: 'POST',
      body: JSON.stringify({ code, stdin }),
    }),

  submitCode: (taskId: number, code: string) =>
    apiFetch<{
      outcome: EvaluationOutcome;
      task: TaskData;
      topicCleared: boolean;
      specializationUnlocked: boolean;
    }>(`/api/tasks/${taskId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  resetTask: (taskId: number) =>
    apiFetch<{ task: TaskData }>(`/api/tasks/${taskId}/reset`, { method: 'POST' }),

  askConcept: (taskId: number, question: string, selectedCode = '') =>
    apiFetch<{ answer: string }>(`/api/tasks/${taskId}/ask`, {
      method: 'POST',
      body: JSON.stringify({ question, selectedCode }),
    }),

  listNotes: () => apiFetch<{ notes: CrashNote[] }>('/api/notes'),

  addNote: (payload: { taskId?: number; taskTitle: string; note: string }) =>
    apiFetch<{ note: CrashNote }>('/api/notes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteNote: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/notes/${id}`, { method: 'DELETE' }),
};
