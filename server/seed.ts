import { C_TOPICS } from './curriculum/c_topics.js';
import { db } from './db.js';

export function seedIfEmpty(): void {
  const existing = db
    .prepare("SELECT id FROM tracks WHERE slug = 'c-zero-to-systems'")
    .get() as { id: number } | undefined;
  if (existing) return;

  const trackRes = db
    .prepare(
      `INSERT INTO tracks (slug, title, language, description)
       VALUES (?, ?, ?, ?)`
    )
    .run(
      'c-zero-to-systems',
      'C // Zero-to-Systems Apprenticeship',
      'c',
      'Adaptive Core C progression from zero up to manual memory and Specialization Projects.'
    );

  const trackId = Number(trackRes.lastInsertRowid);

  const insertTopic = db.prepare(
    `INSERT INTO topics (track_id, order_index, phase, title, how_it_works, tools_json, cleared)
     VALUES (?, ?, ?, ?, ?, ?, 0)`
  );

  const insertTask = db.prepare(
    `INSERT INTO tasks (
      topic_id, variant_index, title, how_it_works, tools_json,
      recommended_tools_json, task_prompt, checkpoints_json, hints_json,
      worked_example_json, expected_output_preview, starter_code,
      test_cases_json, working_solution, optimal_solution, optimal_rationale
    ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const insertProgress = db.prepare(
    `INSERT INTO task_progress (task_id, status, attempts, optimize_attempts, stuck_level, current_code)
     VALUES (?, 'READY', 0, 0, 0, ?)`
  );

  for (const topic of C_TOPICS) {
    const tRes = insertTopic.run(
      trackId,
      topic.orderIndex,
      topic.phase,
      topic.title,
      topic.howItWorks,
      JSON.stringify(topic.tools)
    );
    const topicId = Number(tRes.lastInsertRowid);
    const ch = topic.initialChallenge;
    const taskRes = insertTask.run(
      topicId,
      ch.title,
      ch.howItWorks,
      JSON.stringify(ch.tools),
      JSON.stringify(ch.recommendedTools),
      ch.taskPrompt,
      JSON.stringify(ch.checkpoints),
      JSON.stringify(ch.hints),
      JSON.stringify(ch.workedExample),
      ch.expectedOutputPreview,
      ch.starterCode,
      JSON.stringify(ch.testCases),
      ch.workingSolution,
      ch.optimalSolution,
      ch.optimalRationale
    );
    insertProgress.run(Number(taskRes.lastInsertRowid), ch.starterCode);
  }
}
