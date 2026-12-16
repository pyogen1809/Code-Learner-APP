import type { TestCase } from './curriculum/c_topics.js';
import { runCTestSuite, type SuiteResult } from './runner.js';

export type TaskStatus =
  | 'READY'
  | 'FAIL_RETRY'
  | 'LOCKED_REWRITE'
  | 'PASS_SUBOPTIMAL'
  | 'PASS_OPTIMAL';

export interface TaskRecord {
  id: number;
  topic_id: number;
  variant_index: number;
  title: string;
  how_it_works: string;
  tools_json: string;
  recommended_tools_json: string;
  task_prompt: string;
  checkpoints_json: string;
  hints_json: string;
  worked_example_json: string;
  expected_output_preview: string;
  starter_code: string;
  test_cases_json: string;
  working_solution: string;
  optimal_solution: string;
  optimal_rationale: string;
}

export interface ProgressRecord {
  task_id: number;
  status: TaskStatus;
  attempts: number;
  optimize_attempts: number;
  stuck_level: number;
  current_code: string;
  last_feedback_json: string;
}

export interface EvaluationOutcome {
  state: 'STATE_A' | 'STATE_B' | 'STATE_C' | 'STATE_D';
  status: TaskStatus;
  banner:
    | 'FAIL — LOGIC/OUTPUT ERROR'
    | 'LOCKED — REWRITE REQUIRED'
    | 'PASS — SUBOPTIMAL'
    | 'PASS — OPTIMAL';
  attempts: number;
  optimizeAttempts: number;
  diagnostic: string;
  suite: SuiteResult;
  referenceCode?: string;
  referenceRationale?: string;
  canProceed: boolean;
  aiPowered: boolean;
}

export async function callGeminiJson<T>(apiKey: string, prompt: string): Promise<T | null> {
  if (!apiKey.trim()) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.15 },
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function callGeminiText(apiKey: string, prompt: string): Promise<string | null> {
  if (!apiKey.trim()) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return json.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function heuristicOptimalityCheck(
  topicOrderIndex: number,
  code: string,
  warnings: string
): { isOptimal: boolean; reason: string } {
  const w = warnings.trim();
  if (w.length > 0) {
    return {
      isOptimal: false,
      reason: `Compiler emitted warnings under -Wall -Wextra:\n${w}\nClean C should compile with zero warnings.`,
    };
  }

  const clean = code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

  if (topicOrderIndex === 1 && !/#include\s*<stdio\.h>/.test(clean)) {
    return {
      isOptimal: false,
      reason: 'Include `#include <stdio.h>` on line 1 so your C skeleton is ready for standard I/O.',
    };
  }
  if (topicOrderIndex === 4 && /\/\s*[A-Za-z0-9_]+/.test(clean) && !/\(double\)/.test(clean)) {
    return {
      isOptimal: false,
      reason: 'Cast an operand with `(double)` before dividing so integer division does not truncate decimals.',
    };
  }
  if (topicOrderIndex === 5 && /scanf\s*\(/.test(clean) && !/scanf\s*\([^)]*\)\s*(!=|==|<)/.test(clean)) {
    return {
      isOptimal: false,
      reason: 'Check scanf() return count before using the variable so invalid input does not leave uninitialized data unchecked.',
    };
  }
  if (topicOrderIndex === 11 && /\*\s*\w+/.test(clean) && !/!\s*\w+/.test(clean)) {
    return {
      isOptimal: false,
      reason: 'Check pointer arguments against NULL before dereferencing (*p).',
    };
  }
  if (topicOrderIndex === 13) {
    if (!/malloc\s*\(/.test(clean) || !/free\s*\(/.test(clean)) {
      return {
        isOptimal: false,
        reason: 'Manual memory tasks require pairing malloc() with free() before returning.',
      };
    }
    if (!/==\s*NULL|!\s*\w+/.test(clean)) {
      return {
        isOptimal: false,
        reason: 'Always verify malloc() did not return NULL before writing into the pointer.',
      };
    }
  }
  if ((topicOrderIndex === 14 || topicOrderIndex === 15) && /malloc\s*\(/.test(clean)) {
    return {
      isOptimal: false,
      reason: 'Real-time embedded filters and PID controllers should run in fixed stack/struct memory with zero malloc calls.',
    };
  }

  return {
    isOptimal: true,
    reason: 'Zero compiler warnings, safe bounds/input checks, and clean structure.',
  };
}

function buildFailureDiagnostic(suite: SuiteResult, code: string): string {
  if (!suite.compiled) {
    return `Compiler error:\n${suite.compilerError}`;
  }
  const fail = suite.results.find((r) => !r.passed);
  if (!fail) return 'Verification failed.';
  const slashNHint = /\/n/.test(code)
    ? '\nHint: Your code contains "/n" — newlines in C use a BACKSLASH (\\n), not a forward slash (/n).'
    : '';
  return `Failed test "${fail.description}"${fail.stdin ? ` (stdin: ${JSON.stringify(fail.stdin)})` : ''}.\nExpected: ${JSON.stringify(fail.expectedStdout)}\nActual:   ${JSON.stringify(fail.actualStdout)}${fail.error ? `\nDetails:  ${fail.error}` : ''}${slashNHint}`;
}

export async function evaluateCSubmission(
  task: TaskRecord,
  topicOrderIndex: number,
  progress: ProgressRecord,
  code: string,
  apiKey: string
): Promise<EvaluationOutcome> {
  const testCases = JSON.parse(task.test_cases_json) as TestCase[];
  const suite = await runCTestSuite(code, testCases);

  if (!suite.compiled || !suite.allPassed) {
    const rawDiag = buildFailureDiagnostic(suite, code);

    if (progress.status === 'LOCKED_REWRITE') {
      return {
        state: 'STATE_B',
        status: 'LOCKED_REWRITE',
        banner: 'LOCKED — REWRITE REQUIRED',
        attempts: 3,
        optimizeAttempts: progress.optimize_attempts,
        diagnostic: `${rawDiag}\n\nAdvancement remains locked until your rewritten implementation compiles and passes all tests.`,
        suite,
        referenceCode: task.working_solution,
        referenceRationale: task.optimal_rationale,
        canProceed: false,
        aiPowered: false,
      };
    }

    const nextAttempts = Math.min(3, progress.attempts + 1);
    let aiDiag: string | null = null;
    if (apiKey) {
      const aiRes = await callGeminiJson<{ diagnostic: string }>(
        apiKey,
        `You are a clear, supportive Senior C Engineer reviewing a beginner's submission. Do NOT write the solution or give away the exact code fix.
Task: ${task.task_prompt}
Submitted Code:
${code}
Execution Output:
${rawDiag}
Explain what failed in 2 concise plain-English sentences without writing the answer. Return JSON {"diagnostic":"..."}.`
      );
      aiDiag = aiRes?.diagnostic ?? null;
    }

    if (nextAttempts >= 3) {
      return {
        state: 'STATE_B',
        status: 'LOCKED_REWRITE',
        banner: 'LOCKED — REWRITE REQUIRED',
        attempts: 3,
        optimizeAttempts: progress.optimize_attempts,
        diagnostic: `${aiDiag ?? rawDiag}\n\nAttempt limit (3/3) reached. Read the Working Reference Solution, clear your editor, and type it from memory (Run Local + Submit) to continue.`,
        suite,
        referenceCode: task.working_solution,
        referenceRationale: task.optimal_rationale,
        canProceed: false,
        aiPowered: Boolean(aiDiag),
      };
    }

    return {
      state: 'STATE_A',
      status: 'FAIL_RETRY',
      banner: 'FAIL — LOGIC/OUTPUT ERROR',
      attempts: nextAttempts,
      optimizeAttempts: progress.optimize_attempts,
      diagnostic: aiDiag ?? rawDiag,
      suite,
      canProceed: false,
      aiPowered: Boolean(aiDiag),
    };
  }

  if (progress.status === 'LOCKED_REWRITE') {
    return {
      state: 'STATE_D',
      status: 'PASS_OPTIMAL',
      banner: 'PASS — OPTIMAL',
      attempts: progress.attempts,
      optimizeAttempts: progress.optimize_attempts,
      diagnostic: 'Rewrite verified. You can practice another drill on this topic or advance to the next topic.',
      suite,
      referenceCode: task.optimal_solution,
      referenceRationale: task.optimal_rationale,
      canProceed: true,
      aiPowered: false,
    };
  }

  const heuristic = heuristicOptimalityCheck(topicOrderIndex, code, suite.warnings);
  let isOptimal = heuristic.isOptimal;
  let rationale = heuristic.reason;
  let aiPowered = false;

  if (apiKey) {
    const aiOpt = await callGeminiJson<{ optimal: boolean; feedback: string }>(
      apiKey,
      `You are a strict Senior C Engineer.
Judge optimality STRICTLY on: time/space complexity, input/bounds safety, zero compiler warnings, and clean structure. Never penalize variable naming.
Compiler warnings: ${suite.warnings || 'None'}
Task: ${task.task_prompt}
Optimal Reference:
${task.optimal_solution}
Reference Rationale: ${task.optimal_rationale}
Submitted Passing Code:
${code}
Return JSON: {"optimal": true|false, "feedback": "2 concise engineering sentences."}`
    );
    if (aiOpt && typeof aiOpt.optimal === 'boolean') {
      isOptimal = aiOpt.optimal && suite.warnings.trim().length === 0;
      rationale = aiOpt.feedback;
      aiPowered = true;
    }
  }

  if (isOptimal) {
    return {
      state: 'STATE_D',
      status: 'PASS_OPTIMAL',
      banner: 'PASS — OPTIMAL',
      attempts: progress.attempts,
      optimizeAttempts: progress.optimize_attempts,
      diagnostic: rationale,
      suite,
      referenceCode: task.optimal_solution,
      referenceRationale: task.optimal_rationale,
      canProceed: true,
      aiPowered,
    };
  }

  const nextOpt =
    progress.status === 'PASS_SUBOPTIMAL' ? Math.min(3, progress.optimize_attempts + 1) : 0;

  return {
    state: 'STATE_C',
    status: 'PASS_SUBOPTIMAL',
    banner: 'PASS — SUBOPTIMAL',
    attempts: progress.attempts,
    optimizeAttempts: nextOpt,
    diagnostic: rationale,
    suite,
    referenceCode: task.optimal_solution,
    referenceRationale: task.optimal_rationale,
    canProceed: true,
    aiPowered,
  };
}
