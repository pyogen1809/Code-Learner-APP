import { execFile } from 'node:child_process';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { TestCase } from './curriculum/c_topics.js';

const execFileAsync = promisify(execFile);

export type RunnerBackend = 'local-gcc' | 'local-clang' | 'local-zig' | 'wandbox-sandbox';

export interface RunResult {
  backend: RunnerBackend;
  compiled: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
  warnings: string;
  beginnerTip: string | null;
  timedOut: boolean;
  durationMs: number;
}

export interface TestCaseResult {
  description: string;
  stdin: string;
  expectedStdout: string;
  actualStdout: string;
  passed: boolean;
  error?: string;
}

export interface SuiteResult {
  backend: RunnerBackend;
  compiled: boolean;
  warnings: string;
  compilerError: string;
  allPassed: boolean;
  durationMs: number;
  results: TestCaseResult[];
}

let cachedLocalCompiler: { cmd: string; argsPrefix: string[]; backend: RunnerBackend } | null | undefined;

export function translateBeginnerCompilerError(stderr: string): string | null {
  if (!stderr.trim()) return null;

  const lineMatch = stderr.match(/:(\d+):\d+:\s*(?:error|warning):/);
  const linePrefix = lineMatch ? `Line ${lineMatch[1]}` : 'Your code';

  const RULES: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
    [
      /:(\d+):\d+:\s*error:\s*expected ';'/,
      (m) => `Tip: Line ${Math.max(1, Number(m[1]) - 1)} or ${m[1]} is missing a semicolon (;) at the end of a statement.`,
    ],
    [
      /expected declaration or statement at end of input|expected '\}' at end of input/,
      () => 'Tip: Missing a closing curly brace (}) at the end of a function or block.',
    ],
    [
      /expected '\)' before/,
      () => `Tip: ${linePrefix} is missing a closing parenthesis ")".`,
    ],
    [
      /missing terminating " character/,
      () => `Tip: ${linePrefix} has a string literal missing its closing double quote (").`,
    ],
    [
      /unknown escape sequence/,
      () => `Tip: ${linePrefix} has an invalid escape — C newlines use BACKSLASH (\\n), not forward slash (/n).`,
    ],
    [
      /error:\s*'([^']+)' undeclared/,
      (m) => `Tip: ${linePrefix} uses "${m[1]}" before declaring it (check spelling or add a type like int ${m[1]} = 0;).`,
    ],
    [
      /implicit declaration of function '([^']+)'/,
      (m) => `Tip: ${linePrefix} calls "${m[1]}()" without its #include header (e.g. <stdio.h> / <stdlib.h>) or typo in function name.`,
    ],
    [
      /undefined reference to ['`]main['`]/,
      () => 'Tip: Every C program needs an `int main(void) { return 0; }` entry function.',
    ],
    [
      /makes pointer from integer without a cast/,
      () => `Tip: ${linePrefix} likely passed a variable to scanf() without the address-of operator (&).`,
    ],
    [
      /format '%[^']+' expects argument of type/,
      () => `Tip: ${linePrefix} has a printf/scanf format mismatch (%d = int, %f/%lf = double, %s = char[]).`,
    ],
    [
      /too few arguments to function|too many arguments to function/,
      () => `Tip: ${linePrefix} passes the wrong number of arguments to a function call.`,
    ],
    [
      /suggest parentheses around assignment used as truth value/,
      () => `Tip: ${linePrefix} used "=" (assignment) inside if/while — did you mean "==" (equality)?`,
    ],
    [
      /assignment of read-only/,
      () => `Tip: ${linePrefix} tries to modify a variable marked \`const\`.`,
    ],
    [
      /return-statement with a value, in function returning 'void'/,
      () => `Tip: ${linePrefix} returns a value from a \`void\` function — change return type or remove the value.`,
    ],
    [
      /control reaches end of non-void function/,
      () => `Tip: ${linePrefix} — a non-void function is missing a \`return\` statement on one of its paths.`,
    ],
    [
      /subscripted value is neither array nor pointer/,
      () => `Tip: ${linePrefix} uses \`[...]\` indexing on a variable that is not an array or pointer.`,
    ],
    [
      /division by zero/,
      () => `Tip: ${linePrefix} divides by zero — guard the divisor before dividing.`,
    ],
    [
      /incompatible pointer type/,
      () => `Tip: ${linePrefix} passes a pointer whose type does not match the parameter type.`,
    ],
    [
      /is used uninitialized/,
      () => `Tip: ${linePrefix} reads a variable before giving it an initial value (e.g. \`= 0\`).`,
    ],
    [
      /unused variable/,
      () => `Tip: ${linePrefix} declares a variable that is never used.`,
    ],
  ];

  for (const [pattern, formatter] of RULES) {
    const match = stderr.match(pattern);
    if (match) return formatter(match);
  }
  return null;
}

export async function detectLocalCompiler(forceRefresh = false): Promise<{
  backend: RunnerBackend;
  detail: string;
}> {
  if (forceRefresh) {
    cachedLocalCompiler = undefined;
  }

  if (cachedLocalCompiler === undefined) {
    cachedLocalCompiler = null;
    const candidates: Array<{ cmd: string; argsPrefix: string[]; backend: RunnerBackend }> = [];

    const envGcc = (process.env.GCC_PATH ?? '').trim();
    if (envGcc && fsSync.existsSync(envGcc)) {
      candidates.push({ cmd: envGcc, argsPrefix: [], backend: 'local-gcc' });
    }

    // Standard PATH executables
    candidates.push(
      { cmd: 'gcc', argsPrefix: [], backend: 'local-gcc' },
      { cmd: 'clang', argsPrefix: [], backend: 'local-clang' },
      { cmd: 'zig', argsPrefix: ['cc'], backend: 'local-zig' }
    );

    // Explicit common Windows compiler locations
    if (process.platform === 'win32') {
      const winPaths: Array<{ file: string; backend: RunnerBackend }> = [
        { file: 'C:\\msys64\\ucrt64\\bin\\gcc.exe', backend: 'local-gcc' },
        { file: 'C:\\msys64\\mingw64\\bin\\gcc.exe', backend: 'local-gcc' },
        { file: 'C:\\msys64\\clang64\\bin\\clang.exe', backend: 'local-clang' },
        { file: 'C:\\MinGW\\bin\\gcc.exe', backend: 'local-gcc' },
        { file: 'C:\\mingw64\\bin\\gcc.exe', backend: 'local-gcc' },
        { file: 'C:\\TDM-GCC-64\\bin\\gcc.exe', backend: 'local-gcc' },
        { file: 'C:\\Program Files\\LLVM\\bin\\clang.exe', backend: 'local-clang' },
        { file: path.join(os.homedir(), 'scoop', 'shims', 'gcc.exe'), backend: 'local-gcc' },
        {
          file: path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'gcc.exe'),
          backend: 'local-gcc',
        },
        { file: 'C:\\ProgramData\\chocolatey\\bin\\gcc.exe', backend: 'local-gcc' },
      ];
      for (const wp of winPaths) {
        if (wp.file && fsSync.existsSync(wp.file)) {
          candidates.push({ cmd: wp.file, argsPrefix: [], backend: wp.backend });
        }
      }
    }

    for (const c of candidates) {
      try {
        await execFileAsync(c.cmd, [...c.argsPrefix, '--version'], { timeout: 2500 });
        cachedLocalCompiler = c;
        break;
      } catch {
        // try next
      }
    }
  }

  if (cachedLocalCompiler) {
    return {
      backend: cachedLocalCompiler.backend,
      detail: `local ${path.basename(cachedLocalCompiler.cmd)} (-Wall -Wextra -O2)`,
    };
  }
  return {
    backend: 'wandbox-sandbox',
    detail: 'wandbox gcc-head-c (no local gcc/clang found)',
  };
}

async function runWithLocalCompiler(
  code: string,
  stdin: string,
  compiler: { cmd: string; argsPrefix: string[]; backend: RunnerBackend }
): Promise<RunResult> {
  const start = performance.now();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'workbench-c-'));
  const srcPath = path.join(dir, 'main.c');
  const binPath = path.join(dir, process.platform === 'win32' ? 'main.exe' : 'main');

  try {
    await fs.writeFile(srcPath, code, 'utf8');
    let compileStderr = '';
    try {
      const compRes = await execFileAsync(
        compiler.cmd,
        [...compiler.argsPrefix, '-Wall', '-Wextra', '-std=c11', '-O2', srcPath, '-o', binPath, '-lm'],
        { timeout: 8000 }
      );
      compileStderr = (compRes.stderr ?? '').trim();
    } catch (err: unknown) {
      const e = err as { stderr?: string; stdout?: string; message?: string };
      const rawErr = (e.stderr || e.stdout || e.message || 'Compilation failed').trim();
      return {
        backend: compiler.backend,
        compiled: false,
        exitCode: 1,
        stdout: '',
        stderr: rawErr,
        warnings: '',
        beginnerTip: translateBeginnerCompilerError(rawErr),
        timedOut: false,
        durationMs: Math.round(performance.now() - start),
      };
    }

    const runRes = await new Promise<{ stdout: string; stderr: string; exitCode: number; timedOut: boolean }>(
      (resolve) => {
        const child = execFile(binPath, [], { timeout: 3000, maxBuffer: 512 * 1024 }, (err, stdout, stderr) => {
          if (err) {
            const e = err as { killed?: boolean; code?: number | string };
            resolve({
              stdout: stdout ?? '',
              stderr: stderr ?? '',
              exitCode: typeof e.code === 'number' ? e.code : 1,
              timedOut: Boolean(e.killed),
            });
          } else {
            resolve({ stdout: stdout ?? '', stderr: stderr ?? '', exitCode: 0, timedOut: false });
          }
        });
        if (child.stdin) {
          child.stdin.write(stdin);
          child.stdin.end();
        }
      }
    );

    return {
      backend: compiler.backend,
      compiled: true,
      exitCode: runRes.exitCode,
      stdout: runRes.stdout,
      stderr: runRes.stderr,
      warnings: compileStderr,
      beginnerTip: compileStderr ? translateBeginnerCompilerError(compileStderr) : null,
      timedOut: runRes.timedOut,
      durationMs: Math.round(performance.now() - start),
    };
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

async function runWithWandbox(code: string, stdin: string): Promise<RunResult> {
  const start = performance.now();
  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          code,
          compiler: 'gcc-head-c',
          'compiler-option-raw': '-Wall\n-Wextra\n-std=c11\n-O2\n-lm',
          stdin,
        }),
      });

      if (res.status === 429 && attempt < 2) {
        clearTimeout(timer);
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        continue;
      }

      if (!res.ok) {
        const msg = `Sandbox compiler HTTP ${res.status}`;
        return {
          backend: 'wandbox-sandbox',
          compiled: false,
          exitCode: 1,
          stdout: '',
          stderr: msg,
          warnings: '',
          beginnerTip: null,
          timedOut: false,
          durationMs: Math.round(performance.now() - start),
        };
      }

      const data = (await res.json()) as {
        status?: string;
        signal?: string;
        compiler_error?: string;
        compiler_message?: string;
        program_output?: string;
        program_error?: string;
      };

      const compilerErr = (data.compiler_error ?? '').trim();
      const compilerMsg = (data.compiler_message ?? '').trim();
      const compiled = compilerErr.length === 0;

      if (!compiled) {
        const rawErr = compilerErr || compilerMsg;
        return {
          backend: 'wandbox-sandbox',
          compiled: false,
          exitCode: 1,
          stdout: '',
          stderr: rawErr,
          warnings: '',
          beginnerTip: translateBeginnerCompilerError(rawErr),
          timedOut: false,
          durationMs: Math.round(performance.now() - start),
        };
      }

      const exitCode = Number.parseInt(data.status ?? '0', 10);
      return {
        backend: 'wandbox-sandbox',
        compiled: true,
        exitCode: Number.isNaN(exitCode) ? 1 : exitCode,
        stdout: data.program_output ?? '',
        stderr: data.program_error ?? '',
        warnings: compilerMsg,
        beginnerTip: compilerMsg ? translateBeginnerCompilerError(compilerMsg) : null,
        timedOut: (data.signal ?? '').includes('KILL'),
        durationMs: Math.round(performance.now() - start),
      };
    } catch (err: unknown) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      return {
        backend: 'wandbox-sandbox',
        compiled: false,
        exitCode: 1,
        stdout: '',
        stderr: err instanceof Error ? `Runner error: ${err.message}` : 'Runner request failed',
        warnings: '',
        beginnerTip: null,
        timedOut: false,
        durationMs: Math.round(performance.now() - start),
      };
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    backend: 'wandbox-sandbox',
    compiled: false,
    exitCode: 1,
    stdout: '',
    stderr: 'Sandbox rate limit exceeded',
    warnings: '',
    beginnerTip: null,
    timedOut: false,
    durationMs: Math.round(performance.now() - start),
  };
}

export async function runCProgram(code: string, stdin: string): Promise<RunResult> {
  await detectLocalCompiler();
  if (cachedLocalCompiler) {
    return runWithLocalCompiler(code, stdin, cachedLocalCompiler);
  }
  return runWithWandbox(code, stdin);
}

function normalizeOutput(text: string): string {
  return text.replace(/\r\n/g, '\n').trimEnd();
}

export async function runCTestSuite(code: string, testCases: TestCase[]): Promise<SuiteResult> {
  const start = performance.now();
  const results: TestCaseResult[] = [];
  let backend: RunnerBackend = 'wandbox-sandbox';
  let warnings = '';

  for (const tc of testCases) {
    const run = await runCProgram(code, tc.stdin);
    backend = run.backend;
    if (run.warnings && !warnings) {
      warnings = run.warnings;
    }

    if (!run.compiled) {
      return {
        backend,
        compiled: false,
        warnings: '',
        compilerError: run.stderr || 'Compilation error',
        allPassed: false,
        durationMs: Math.round(performance.now() - start),
        results: [],
      };
    }

    const actualNorm = normalizeOutput(run.stdout);
    const expectedNorm = normalizeOutput(tc.expectedStdout);
    const passed = run.exitCode === 0 && !run.timedOut && actualNorm === expectedNorm;

    results.push({
      description: tc.description,
      stdin: tc.stdin,
      expectedStdout: tc.expectedStdout,
      actualStdout: run.stdout,
      passed,
      error: run.timedOut
        ? 'Execution timed out (>3000ms)'
        : run.exitCode !== 0
          ? `Exited with code ${run.exitCode}${run.stderr ? `: ${run.stderr}` : ''}`
          : undefined,
    });
  }

  return {
    backend,
    compiled: true,
    warnings,
    compilerError: '',
    allPassed: results.every((r) => r.passed),
    durationMs: Math.round(performance.now() - start),
    results,
  };
}
