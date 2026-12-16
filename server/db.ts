import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'workbench.db');
export const db = new DatabaseSync(DB_PATH);

// Upgrade schema cleanly when new UX columns (checkpoints / stuck_level) are absent
const taskCols = db.prepare("PRAGMA table_info('tasks')").all() as Array<{ name: string }>;
if (taskCols.length > 0 && !taskCols.some((c) => c.name === 'checkpoints_json')) {
  db.exec(`
    DROP TABLE IF EXISTS crash_notes;
    DROP TABLE IF EXISTS tool_mastery;
    DROP TABLE IF EXISTS task_progress;
    DROP TABLE IF EXISTS tasks;
    DROP TABLE IF EXISTS topics;
    DROP TABLE IF EXISTS tracks;
  `);
}

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    language TEXT NOT NULL,
    description TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,
    phase TEXT NOT NULL,
    title TEXT NOT NULL,
    how_it_works TEXT NOT NULL,
    tools_json TEXT NOT NULL,
    cleared INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    variant_index INTEGER NOT NULL,
    title TEXT NOT NULL,
    how_it_works TEXT NOT NULL,
    tools_json TEXT NOT NULL,
    recommended_tools_json TEXT NOT NULL,
    task_prompt TEXT NOT NULL,
    checkpoints_json TEXT NOT NULL DEFAULT '[]',
    hints_json TEXT NOT NULL DEFAULT '{}',
    worked_example_json TEXT NOT NULL DEFAULT 'null',
    expected_output_preview TEXT NOT NULL,
    starter_code TEXT NOT NULL,
    test_cases_json TEXT NOT NULL,
    working_solution TEXT NOT NULL,
    optimal_solution TEXT NOT NULL,
    optimal_rationale TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS task_progress (
    task_id INTEGER PRIMARY KEY REFERENCES tasks(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'READY',
    attempts INTEGER NOT NULL DEFAULT 0,
    optimize_attempts INTEGER NOT NULL DEFAULT 0,
    stuck_level INTEGER NOT NULL DEFAULT 0,
    current_code TEXT NOT NULL DEFAULT '',
    last_feedback_json TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS crash_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
    task_title TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tool_mastery (
    tool_key TEXT PRIMARY KEY,
    uses_count INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
