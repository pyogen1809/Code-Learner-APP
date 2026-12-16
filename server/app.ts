import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import {
  C_TOOL_GLOSSARY,
  extractMasteredKeysFromCode,
  findGlossaryEntry,
} from './curriculum/c_glossary.js';
import { C_TOPICS, type TestCase } from './curriculum/c_topics.js';
import { generatePracticeChallenge } from './curriculum/practice_generator.js';
import {
  callGeminiText,
  evaluateCSubmission,
  type EvaluationInputProgress,
} from './evaluator.js';
import { detectLocalCompiler, runCProgram } from './runner.js';

const ENV_LOCAL_PATH = path.resolve(process.cwd(), '.env.local');

if (!process.env.VERCEL) {
  for (const envFile of ['.env.local', '.env']) {
    const p = path.resolve(process.cwd(), envFile);
    if (fs.existsSync(p) && typeof process.loadEnvFile === 'function') {
      process.loadEnvFile(p);
    }
  }
}

export const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

function resolveGeminiKey(req: express.Request): string {
  const headerKey = req.header('x-gemini-key');
  if (headerKey && headerKey.trim()) return headerKey.trim();
  return (process.env.GEMINI_API_KEY ?? '').trim();
}

function updateEnvLocalVar(varName: string, value: string): boolean {
  if (process.env.VERCEL) return false;
  try {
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
    return true;
  } catch {
    return false;
  }
}

app.get('/api/health', async (req, res) => {
  const refresh = req.query.refresh === '1';
  const compiler = await detectLocalCompiler(refresh);
  res.json({
    ok: true,
    isVercel: Boolean(process.env.VERCEL),
    compiler,
    hasServerGeminiKey: Boolean((process.env.GEMINI_API_KEY ?? '').trim()),
  });
});

app.get('/api/curriculum', (_req, res) => {
  res.json({
    track: {
      id: 1,
      slug: 'c-zero-to-systems',
      title: 'C // Zero-to-Systems Apprenticeship',
      language: 'c',
      description:
        'Adaptive Core C progression from zero up to manual memory and Specialization Projects.',
    },
    topics: C_TOPICS,
    glossary: C_TOOL_GLOSSARY,
  });
});

app.post('/api/settings/gemini-key', (req, res) => {
  const { apiKey } = req.body as { apiKey?: string };
  if (typeof apiKey !== 'string') {
    res.status(400).json({ error: 'apiKey string required' });
    return;
  }
  const clean = apiKey.trim();
  const wroteEnvFile = updateEnvLocalVar('GEMINI_API_KEY', clean);
  if (!process.env.VERCEL) {
    process.env.GEMINI_API_KEY = clean;
  }
  res.json({
    ok: true,
    wroteEnvFile,
    hasServerGeminiKey: Boolean((process.env.GEMINI_API_KEY ?? '').trim()),
  });
});

app.post('/api/run', async (req, res) => {
  const { code, stdin = '' } = req.body as { code?: string; stdin?: string };
  if (typeof code !== 'string') {
    res.status(400).json({ error: 'code is required' });
    return;
  }
  const result = await runCProgram(code, stdin);
  res.json(result);
});

app.post('/api/submit', async (req, res) => {
  const {
    topicOrderIndex,
    title,
    taskPrompt,
    testCases,
    workingSolution,
    optimalSolution,
    optimalRationale,
    progress,
    code,
  } = req.body as {
    topicOrderIndex?: number;
    title?: string;
    taskPrompt?: string;
    testCases?: TestCase[];
    workingSolution?: string;
    optimalSolution?: string;
    optimalRationale?: string;
    progress?: EvaluationInputProgress;
    code?: string;
  };

  if (typeof code !== 'string' || !Array.isArray(testCases) || !progress) {
    res.status(400).json({ error: 'code, testCases, and progress are required' });
    return;
  }

  const outcome = await evaluateCSubmission(
    {
      topicOrderIndex: topicOrderIndex ?? 1,
      title: title ?? 'Drill',
      taskPrompt: taskPrompt ?? '',
      testCases,
      workingSolution: workingSolution ?? '',
      optimalSolution: optimalSolution ?? '',
      optimalRationale: optimalRationale ?? '',
    },
    progress,
    code,
    resolveGeminiKey(req)
  );

  const matchedTools = outcome.canProceed ? extractMasteredKeysFromCode(code) : [];
  res.json({ outcome, matchedTools });
});

app.post('/api/practice', async (req, res) => {
  const { orderIndex, topicTitle, howItWorks, tools, variantIndex } = req.body as {
    orderIndex?: number;
    topicTitle?: string;
    howItWorks?: string;
    tools?: string[];
    variantIndex?: number;
  };

  if (!orderIndex || !topicTitle || !variantIndex) {
    res.status(400).json({ error: 'orderIndex, topicTitle, and variantIndex are required' });
    return;
  }

  const challenge = await generatePracticeChallenge({
    orderIndex,
    topicTitle,
    howItWorks: howItWorks ?? '',
    tools: tools ?? [],
    variantIndex,
    apiKey: resolveGeminiKey(req),
  });

  res.json({ challenge });
});

app.post('/api/ask', async (req, res) => {
  const { title, howItWorks, question, selectedCode = '' } = req.body as {
    title?: string;
    howItWorks?: string;
    question?: string;
    selectedCode?: string;
  };

  if (!question || !question.trim()) {
    res.status(400).json({ error: 'question is required' });
    return;
  }

  const apiKey = resolveGeminiKey(req);
  let answer: string | null = null;
  if (apiKey) {
    answer = await callGeminiText(
      apiKey,
      `Answer the learner's technical question concisely (2-3 plain-English sentences). Do NOT write or spoil the active task solution.
Topic Context: ${howItWorks ?? ''}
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
        `Concept Note (${title ?? 'C Drill'}):`,
        howItWorks ?? '',
        'Tip: Highlight a specific line in the editor to ask about its tokens, or click "review: heuristic" in the top-right to connect Gemini AI.',
      ]
        .filter(Boolean)
        .join('\n\n');
    }
  }

  res.json({ answer });
});
