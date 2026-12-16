import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { extractMasteredKeysFromCode, findGlossaryEntry } from './curriculum/c_glossary.js';
import type { StuckHints, TestCase, WorkedExample } from './curriculum/c_topics.js';
import { generatePracticeChallenge } from './curriculum/practice_generator.js';
import { db } from './db.js';
import {
  callGeminiText,
  evaluateCSubmission,
  type ProgressRecord,
  type TaskRecord,
} from './evaluator.js';
import { detectLocalCompiler, runCProgram } from './runner.js';
import { seedIfEmpty } from './seed.js';

const ENV_LOCAL_PATH = path.resolve(process.cwd(), '.env.local');

for (const envFile of ['.env.local', '.env']) {
  const p = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(p) && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(p);
  }
}

seedIfEmpty();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function resolveGeminiKey(req: express.Request): string {
  const headerKey = req.header('x-gemini-key');
  if (headerKey && headerKey.trim()) return headerKey.trim();
  return (process.env.GEMINI_API_KEY ?? '').trim();
}

function getMasteryMap(): Map<string, number> {
  const rows = db.prepare('SELECT tool_key, uses_count FROM tool_mastery').all() as Array<{
    tool_key: string;
    uses_count: number;
  }>;
  const map = new Map<string, number>();
  for (const r of rows) {
    map.set(r.tool_key, r.uses_count);
  }
  return map;
}

function recordToolMastery(code: string, taskTools: string[]): void {
  const keys = new Set<string>(extractMasteredKeysFromCode(code));
  for (const label of taskTools) {
    const entry = findGlossaryEntry(label);
    if (entry) keys.add(entry.key);
  }
  const upsert = db.prepare(
    `INSERT INTO tool_mastery (tool_key, uses_count, updated_at)
     VALUES (?, 1, datetime('now'))
     ON CONFLICT(tool_key) DO UPDATE SET
       uses_count = tool_mastery.uses_count + 1,
       updated_at = datetime('now')`
  );
  for (const key of keys) {
    upsert.run(key);
  }
}

function buildToolHints(tools: string[], variantIndex: number, masteryMap: Map<string, number>) {
  return tools.map((label) => {
    const entry = findGlossaryEntry(label);
    if (!entry) {
      return {
        label,
        level: 'none' as const,
        what: null,
        how: null,
        where: null,
        shortRecall: null,
      };
    }
    const uses = masteryMap.get(entry.key) ?? 0;

    if (variantIndex >= 3 || uses >= 3) {
      return {
        label,
        level: 'none' as const,
        what: null,
        how: null,
        where: null,
        shortRecall: null,
      };
    }
    if (uses >= 1 || variantIndex === 2) {
      return {
        label,
        level: 'short' as const,
        what: null,
        how: null,
        where: null,
        shortRecall: entry.shortRecall,
      };
    }
    return {
      label,
      level: 'full' as const,
      what: entry.what,
      how: entry.how,
      where: entry.where,
      shortRecall: entry.shortRecall,
    };
  });
}

function formatTaskForClient(task: TaskRecord, prog: ProgressRecord, masteryMap = getMasteryMap()) {
  const unlockedRef =
    prog.status === 'LOCKED_REWRITE' ||
    prog.status === 'PASS_SUBOPTIMAL' ||
    prog.status === 'PASS_OPTIMAL';

  const parsedFeedback = prog.last_feedback_json ? JSON.parse(prog.last_feedback_json) : null;
  const lastFeedback =
    parsedFeedback && typeof parsedFeedback === 'object' && parsedFeedback.banner
      ? parsedFeedback
      : null;

  const testCases = JSON.parse(task.test_cases_json) as TestCase[];
  const tools = JSON.parse(task.tools_json) as string[];
  const checkpoints = JSON.parse(task.checkpoints_json || '[]') as string[];
  const hints = JSON.parse(task.hints_json || '{}') as Partial<StuckHints>;
  const workedExample = JSON.parse(task.worked_example_json || 'null') as WorkedExample | null;
  const needsStdin = testCases.some((tc) => tc.stdin.trim().length > 0);

  const stuckLevel = prog.stuck_level ?? 0;
  const revealedHints = {
    toolHint: stuckLevel >= 1 ? (hints.toolHint ?? null) : null,
    shapeHint: stuckLevel >= 2 ? (hints.shapeHint ?? null) : null,
    partialSkeleton: stuckLevel >= 3 ? (hints.partialSkeleton ?? null) : null,
  };

  return {
    id: task.id,
    topicId: task.topic_id,
    variantIndex: task.variant_index,
    title: task.title,
    howItWorks: task.how_it_works,
    tools,
    toolHints: buildToolHints(tools, task.variant_index, masteryMap),
    recommendedTools: JSON.parse(task.recommended_tools_json) as string[],
    taskPrompt: task.task_prompt,
    checkpoints,
    revealedHints,
    workedExample: task.variant_index === 1 ? workedExample : null,
    expectedOutputPreview: task.expected_output_preview,
    needsStdin,
    starterCode: task.starter_code,
    sampleTestCases: testCases.slice(0, 2),
    totalTestCount: testCases.length,
    progress: {
      status: prog.status,
      attempts: prog.attempts,
      optimizeAttempts: prog.optimize_attempts,
      stuckLevel,
      currentCode: prog.current_code || task.starter_code,
      lastFeedback,
    },
    referenceCode: unlockedRef
      ? prog.status === 'LOCKED_REWRITE'
        ? task.working_solution
        : task.optimal_solution
      : null,
    referenceRationale: unlockedRef ? task.optimal_rationale : null,
  };
}

function updateEnvLocalVar(varName: string, value: string): void {
  let content = '';
  if (fs.existsSync(ENV_LOCAL_PATH)) {
    content = fs.readFileSync(ENV_LOCAL_PATH, 'utf8');
  }
  const lines = content ? content.split(/\r?\n/) : [];
  let found = false;
  const updated = lines.map((line) => {
    if (line.startsWith(`${varName}=`)) {
      found = true;
      return `${varName}=${value}`;
    }
    return line;
  });
  if (!found) {
    updated.push(`${varName}=${value}`);
  }
  fs.writeFileSync(
    ENV_LOCAL_PATH,
    `${updated.filter((l, i, arr) => i < arr.length - 1 || l !== '').join('\n')}\n`,
    'utf8'
  );
}

app.get('/api/health', async (req, res) => {
  const refresh = req.query.refresh === '1';
  const compiler = await detectLocalCompiler(refresh);
  res.json({
    ok: true,
    compiler,
    hasServerGeminiKey: Boolean((process.env.GEMINI_API_KEY ?? '').trim()),
  });
});

app.post('/api/settings/gemini-key', (req, res) => {
  const { apiKey } = req.body as { apiKey?: string };
  if (typeof apiKey !== 'string') {
    res.status(400).json({ error: 'apiKey string required' });
    return;
  }
  const clean = apiKey.trim();
  updateEnvLocalVar('GEMINI_API_KEY', clean);
  process.env.GEMINI_API_KEY = clean;
  res.json({ ok: true, hasServerGeminiKey: Boolean(clean) });
});

app.get('/api/home', (_req, res) => {
  const track = db.prepare('SELECT * FROM tracks ORDER BY id ASC LIMIT 1').get() as
    | { id: number; slug: string; title: string; description: string }
    | undefined;

  if (!track) {
    res.json({ track: null, hasStarted: false, recentWork: null });
    return;
  }

  const rows = db
    .prepare(
      `SELECT
         tk.id AS task_id, tk.variant_index, tk.title AS task_title, tk.starter_code,
         tp.id AS topic_id, tp.order_index AS topic_order, tp.title AS topic_title, tp.cleared,
         pr.status, pr.attempts, pr.stuck_level, pr.current_code, pr.last_feedback_json, pr.updated_at
       FROM tasks tk
       JOIN topics tp ON tp.id = tk.topic_id
       JOIN task_progress pr ON pr.task_id = tk.id
       WHERE tp.track_id = ?
       ORDER BY pr.updated_at DESC, tp.order_index ASC, tk.variant_index DESC`
    )
    .all(track.id) as Array<{
    task_id: number;
    variant_index: number;
    task_title: string;
    starter_code: string;
    topic_id: number;
    topic_order: number;
    topic_title: string;
    cleared: number;
    status: string;
    attempts: number;
    stuck_level: number;
    current_code: string;
    last_feedback_json: string;
    updated_at: string;
  }>;

  const activeRow = rows.find(
    (r) =>
      r.status !== 'READY' ||
      r.attempts > 0 ||
      r.stuck_level > 0 ||
      (r.current_code && r.current_code !== r.starter_code) ||
      r.variant_index > 1
  );

  if (!activeRow) {
    res.json({ track, hasStarted: false, recentWork: null });
    return;
  }

  let parsedFb: { suite?: { compiled?: boolean } } | null = null;
  try {
    parsedFb = activeRow.last_feedback_json ? JSON.parse(activeRow.last_feedback_json) : null;
  } catch {
    parsedFb = null;
  }

  let nextAction = `Action: Complete and submit Drill #${activeRow.variant_index}`;
  if (activeRow.status === 'LOCKED_REWRITE') {
    nextAction = `Action: Rewrite working solution from memory and submit Drill #${activeRow.variant_index}`;
  } else if (activeRow.status === 'FAIL_RETRY') {
    if (parsedFb?.suite && parsedFb.suite.compiled === false) {
      nextAction = `Action: Fix compiler syntax error and submit Drill #${activeRow.variant_index}`;
    } else {
      nextAction = `Action: Fix logic error (Attempt ${activeRow.attempts}/3) and resubmit Drill #${activeRow.variant_index}`;
    }
  } else if (activeRow.status === 'PASS_SUBOPTIMAL') {
    nextAction = `Action: Refactor Drill #${activeRow.variant_index} to optimal or advance to the next topic`;
  } else if (activeRow.status === 'PASS_OPTIMAL') {
    nextAction = `Action: Practice another drill or advance from Topic ${activeRow.topic_order}`;
  } else if (activeRow.current_code !== activeRow.starter_code) {
    nextAction = `Action: Run Local and submit Drill #${activeRow.variant_index}`;
  }

  const clearedTopics = db
    .prepare("SELECT COUNT(*) AS cnt FROM topics WHERE track_id = ? AND phase = 'Core C' AND cleared = 1")
    .get(track.id) as { cnt: number };
  const totalCoreTopics = db
    .prepare("SELECT COUNT(*) AS cnt FROM topics WHERE track_id = ? AND phase = 'Core C'")
    .get(track.id) as { cnt: number };

  res.json({
    track,
    hasStarted: true,
    recentWork: {
      trackId: track.id,
      trackTitle: 'C Systems & Foundations',
      topicId: activeRow.topic_id,
      topicOrder: activeRow.topic_order,
      topicTitle: activeRow.topic_title,
      taskId: activeRow.task_id,
      variantIndex: activeRow.variant_index,
      status: activeRow.status,
      nextAction,
      clearedCoreTopics: clearedTopics.cnt,
      totalCoreTopics: totalCoreTopics.cnt,
      updatedAt: activeRow.updated_at,
    },
  });
});

app.get('/api/tracks', (_req, res) => {
  const tracks = db.prepare('SELECT * FROM tracks ORDER BY id ASC').all();
  res.json({ tracks });
});

app.get('/api/tracks/:id', (req, res) => {
  const trackId = Number(req.params.id);
  const track = db.prepare('SELECT * FROM tracks WHERE id = ?').get(trackId);
  if (!track) {
    res.status(404).json({ error: 'Track not found' });
    return;
  }

  const masteryMap = getMasteryMap();
  const topics = db
    .prepare('SELECT * FROM topics WHERE track_id = ? ORDER BY order_index ASC')
    .all(trackId) as Array<{
    id: number;
    track_id: number;
    order_index: number;
    phase: string;
    title: string;
    how_it_works: string;
    tools_json: string;
    cleared: number;
  }>;

  const coreTopics = topics.filter((tp) => tp.phase === 'Core C');
  const specializationUnlocked =
    coreTopics.length > 0 && coreTopics.every((tp) => tp.cleared === 1);

  const formattedTopics = topics.map((tp) => {
    const taskRows = db
      .prepare('SELECT * FROM tasks WHERE topic_id = ? ORDER BY variant_index ASC')
      .all(tp.id) as unknown as TaskRecord[];

    const tasks = taskRows.map((task) => {
      let prog = db
        .prepare('SELECT * FROM task_progress WHERE task_id = ?')
        .get(task.id) as unknown as ProgressRecord | undefined;
      if (!prog) {
        db.prepare(
          `INSERT INTO task_progress (task_id, status, attempts, optimize_attempts, stuck_level, current_code)
           VALUES (?, 'READY', 0, 0, 0, ?)`
        ).run(task.id, task.starter_code);
        prog = db
          .prepare('SELECT * FROM task_progress WHERE task_id = ?')
          .get(task.id) as unknown as ProgressRecord;
      }
      return formatTaskForClient(task, prog, masteryMap);
    });

    return {
      id: tp.id,
      trackId: tp.track_id,
      orderIndex: tp.order_index,
      phase: tp.phase,
      title: tp.title,
      howItWorks: tp.how_it_works,
      tools: JSON.parse(tp.tools_json) as string[],
      cleared: Boolean(tp.cleared),
      locked: tp.phase === 'Specialization' && !specializationUnlocked,
      tasks,
    };
  });

  res.json({ track, topics: formattedTopics, specializationUnlocked });
});

app.post('/api/topics/:topicId/practice', async (req, res) => {
  const topicId = Number(req.params.topicId);
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topicId) as
    | {
        id: number;
        order_index: number;
        title: string;
        how_it_works: string;
        tools_json: string;
      }
    | undefined;

  if (!topic) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  const maxRow = db
    .prepare('SELECT COALESCE(MAX(variant_index), 0) AS max_v FROM tasks WHERE topic_id = ?')
    .get(topicId) as { max_v: number };
  const nextVariant = maxRow.max_v + 1;

  const challenge = await generatePracticeChallenge({
    orderIndex: topic.order_index,
    topicTitle: topic.title,
    howItWorks: topic.how_it_works,
    tools: JSON.parse(topic.tools_json) as string[],
    variantIndex: nextVariant,
    apiKey: resolveGeminiKey(req),
  });

  const taskRes = db
    .prepare(
      `INSERT INTO tasks (
        topic_id, variant_index, title, how_it_works, tools_json,
        recommended_tools_json, task_prompt, checkpoints_json, hints_json,
        worked_example_json, expected_output_preview, starter_code,
        test_cases_json, working_solution, optimal_solution, optimal_rationale
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      topicId,
      nextVariant,
      challenge.title,
      challenge.howItWorks,
      JSON.stringify(challenge.tools),
      JSON.stringify(challenge.recommendedTools),
      challenge.taskPrompt,
      JSON.stringify(challenge.checkpoints),
      JSON.stringify(challenge.hints),
      JSON.stringify(challenge.workedExample),
      challenge.expectedOutputPreview,
      challenge.starterCode,
      JSON.stringify(challenge.testCases),
      challenge.workingSolution,
      challenge.optimalSolution,
      challenge.optimalRationale
    );

  const newTaskId = Number(taskRes.lastInsertRowid);
  db.prepare(
    `INSERT INTO task_progress (task_id, status, attempts, optimize_attempts, stuck_level, current_code)
     VALUES (?, 'READY', 0, 0, 0, ?)`
  ).run(newTaskId, challenge.starterCode);

  const taskRow = db.prepare('SELECT * FROM tasks WHERE id = ?').get(newTaskId) as unknown as TaskRecord;
  const progRow = db
    .prepare('SELECT * FROM task_progress WHERE task_id = ?')
    .get(newTaskId) as unknown as ProgressRecord;

  res.json({ task: formatTaskForClient(taskRow, progRow) });
});

app.post('/api/tasks/:id/stuck', (req, res) => {
  const taskId = Number(req.params.id);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as unknown as TaskRecord | undefined;
  const prog = db.prepare('SELECT * FROM task_progress WHERE task_id = ?').get(taskId) as unknown as
    | ProgressRecord
    | undefined;
  if (!task || !prog) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  const nextLevel = Math.min(3, (prog.stuck_level ?? 0) + 1);
  db.prepare(`UPDATE task_progress SET stuck_level = ?, updated_at = datetime('now') WHERE task_id = ?`).run(
    nextLevel,
    taskId
  );
  const updatedProg = db
    .prepare('SELECT * FROM task_progress WHERE task_id = ?')
    .get(taskId) as unknown as ProgressRecord;
  res.json({ task: formatTaskForClient(task, updatedProg) });
});

app.post('/api/tasks/:id/run-example', async (req, res) => {
  const taskId = Number(req.params.id);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as unknown as TaskRecord | undefined;
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  const ex = JSON.parse(task.worked_example_json || 'null') as WorkedExample | null;
  if (!ex) {
    res.status(400).json({ error: 'No worked example on this drill' });
    return;
  }
  const result = await runCProgram(ex.code, '');
  res.json(result);
});

app.post('/api/tasks/:id/draft', (req, res) => {
  const taskId = Number(req.params.id);
  const { code } = req.body as { code?: string };
  if (typeof code !== 'string') {
    res.status(400).json({ error: 'code string required' });
    return;
  }
  db.prepare(
    `UPDATE task_progress SET current_code = ?, updated_at = datetime('now') WHERE task_id = ?`
  ).run(code, taskId);
  res.json({ ok: true });
});

app.post('/api/tasks/:id/run', async (req, res) => {
  const taskId = Number(req.params.id);
  const { code, stdin = '' } = req.body as { code?: string; stdin?: string };
  if (typeof code !== 'string') {
    res.status(400).json({ error: 'code is required' });
    return;
  }

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as unknown as TaskRecord | undefined;
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  db.prepare(
    `UPDATE task_progress SET current_code = ?, updated_at = datetime('now') WHERE task_id = ?`
  ).run(code, taskId);

  const result = await runCProgram(code, stdin);
  res.json(result);
});

app.post('/api/tasks/:id/submit', async (req, res) => {
  const taskId = Number(req.params.id);
  const { code } = req.body as { code?: string };
  if (typeof code !== 'string') {
    res.status(400).json({ error: 'code is required' });
    return;
  }

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as unknown as TaskRecord | undefined;
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const topic = db
    .prepare('SELECT id, order_index, track_id FROM topics WHERE id = ?')
    .get(task.topic_id) as { id: number; order_index: number; track_id: number } | undefined;

  const prog = db
    .prepare('SELECT * FROM task_progress WHERE task_id = ?')
    .get(taskId) as unknown as ProgressRecord | undefined;
  if (!prog) {
    res.status(404).json({ error: 'Task progress missing' });
    return;
  }

  const outcome = await evaluateCSubmission(
    task,
    topic?.order_index ?? 1,
    prog,
    code,
    resolveGeminiKey(req)
  );

  db.prepare(
    `UPDATE task_progress
     SET status = ?, attempts = ?, optimize_attempts = ?, current_code = ?,
         last_feedback_json = ?, updated_at = datetime('now')
     WHERE task_id = ?`
  ).run(
    outcome.status,
    outcome.attempts,
    outcome.optimizeAttempts,
    code,
    JSON.stringify(outcome),
    taskId
  );

  if (outcome.canProceed && topic) {
    db.prepare('UPDATE topics SET cleared = 1 WHERE id = ?').run(topic.id);
    recordToolMastery(code, JSON.parse(task.tools_json) as string[]);
  }

  const coreRows = db
    .prepare("SELECT cleared FROM topics WHERE track_id = ? AND phase = 'Core C'")
    .all(topic?.track_id ?? 1) as Array<{ cleared: number }>;
  const specializationUnlocked = coreRows.length > 0 && coreRows.every((r) => r.cleared === 1);

  const updatedProg = db
    .prepare('SELECT * FROM task_progress WHERE task_id = ?')
    .get(taskId) as unknown as ProgressRecord;

  res.json({
    outcome,
    task: formatTaskForClient(task, updatedProg),
    topicCleared: outcome.canProceed,
    specializationUnlocked,
  });
});

app.post('/api/tasks/:id/reset', (req, res) => {
  const taskId = Number(req.params.id);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as unknown as TaskRecord | undefined;
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  db.prepare(
    `UPDATE task_progress
     SET status = 'READY', attempts = 0, optimize_attempts = 0, stuck_level = 0,
         current_code = ?, last_feedback_json = '{}', updated_at = datetime('now')
     WHERE task_id = ?`
  ).run(task.starter_code, taskId);

  const updatedProg = db
    .prepare('SELECT * FROM task_progress WHERE task_id = ?')
    .get(taskId) as unknown as ProgressRecord;

  res.json({ task: formatTaskForClient(task, updatedProg) });
});

app.post('/api/tasks/:id/ask', async (req, res) => {
  const taskId = Number(req.params.id);
  const { question, selectedCode = '' } = req.body as {
    question?: string;
    selectedCode?: string;
  };
  if (!question || !question.trim()) {
    res.status(400).json({ error: 'question is required' });
    return;
  }

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as unknown as TaskRecord | undefined;
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const apiKey = resolveGeminiKey(req);
  let answer: string | null = null;
  if (apiKey) {
    answer = await callGeminiText(
      apiKey,
      `Answer the learner's technical question concisely (2-3 plain-English sentences). Do NOT write or spoil the active task solution.
Topic Context: ${task.how_it_works}
${selectedCode.trim() ? `Selected Line/Code:\n${selectedCode.trim()}\n` : ''}Question: ${question}`
    );
  }

  if (!answer) {
    const matchedKeys = selectedCode ? extractMasteredKeysFromCode(selectedCode) : [];
    const glossaryHits = matchedKeys
      .map((k) => findGlossaryEntry(k))
      .filter(Boolean)
      .slice(0, 2);

    if (glossaryHits.length > 0) {
      answer = glossaryHits
        .map((g) => `${g!.key}: ${g!.what} ${g!.how}`)
        .join('\n\n');
    } else {
      answer = [
        `Concept Note (${task.title}):`,
        task.how_it_works,
        'Tip: Highlight a specific line in the editor to ask about its tokens, or click "review: heuristic" in the top-right to connect Gemini AI.',
      ].join('\n\n');
    }
  }

  res.json({ answer });
});

app.get('/api/notes', (_req, res) => {
  const notes = db.prepare('SELECT * FROM crash_notes ORDER BY id DESC').all();
  res.json({ notes });
});

app.post('/api/notes', (req, res) => {
  const { taskId, taskTitle, note } = req.body as {
    taskId?: number;
    taskTitle?: string;
    note?: string;
  };
  if (!note || !note.trim()) {
    res.status(400).json({ error: 'note is required' });
    return;
  }
  const info = db
    .prepare('INSERT INTO crash_notes (task_id, task_title, note) VALUES (?, ?, ?)')
    .run(taskId ?? null, taskTitle ?? 'General', note.trim());
  const created = db.prepare('SELECT * FROM crash_notes WHERE id = ?').get(Number(info.lastInsertRowid));
  res.json({ note: created });
});

app.delete('/api/notes/:id', (req, res) => {
  db.prepare('DELETE FROM crash_notes WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Engineering Code Workbench listening on http://localhost:${PORT}`);
});
