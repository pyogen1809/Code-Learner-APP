import type {
  ConceptVisual,
  CrashNote,
  EvaluationOutcome,
  RecentWork,
  TaskData,
  TaskStatus,
  TestCase,
  ToolHint,
  TopicData,
  WorkedExample,
} from './types';

export interface GlossaryEntry {
  key: string;
  what: string;
  how: string;
  where: string;
  shortRecall: string;
}

export interface RawChallenge {
  title: string;
  textbookRef?: string;
  howItWorks: string;
  tools: string[];
  recommendedTools: string[];
  taskPrompt: string;
  checkpoints: string[];
  hints: {
    toolHint: string;
    shapeHint: string;
    partialSkeleton: string;
  };
  workedExample: WorkedExample | null;
  expectedOutputPreview: string;
  starterCode: string;
  testCases: TestCase[];
  workingSolution: string;
  optimalSolution: string;
  optimalRationale: string;
}

export interface RawTopic {
  orderIndex: number;
  phase: 'Core C' | 'Specialization';
  title: string;
  textbookRef: string;
  howItWorks: string;
  lessonSummary: string[];
  visual: ConceptVisual;
  tools: string[];
  initialChallenge: RawChallenge;
  presetDrills?: RawChallenge[];
}

export interface PersistedTaskProgress {
  status: TaskStatus;
  attempts: number;
  optimizeAttempts: number;
  stuckLevel: number;
  currentCode: string;
  lastFeedback: EvaluationOutcome | null;
  updatedAt: string;
}

export interface PersistedState {
  clearedTopics: Record<number, boolean>;
  extraDrills: Record<number, RawChallenge[]>;
  progress: Record<string, PersistedTaskProgress>;
  toolMastery: Record<string, number>;
  notes: CrashNote[];
}

const STORAGE_KEY = 'engineering_workbench_state_v1';

export function taskKey(topicOrderIndex: number, variantIndex: number): string {
  return `${topicOrderIndex}:${variantIndex}`;
}

export function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        clearedTopics: parsed.clearedTopics ?? {},
        extraDrills: parsed.extraDrills ?? {},
        progress: parsed.progress ?? {},
        toolMastery: parsed.toolMastery ?? {},
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      };
    }
  } catch {
    // ignore corrupt storage
  }
  return {
    clearedTopics: {},
    extraDrills: {},
    progress: {},
    toolMastery: {},
    notes: [],
  };
}

export function savePersistedState(state: PersistedState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function parseImportedState(raw: string): PersistedState {
  const parsed = JSON.parse(raw) as Partial<PersistedState>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid progress file format.');
  }
  return {
    clearedTopics: parsed.clearedTopics && typeof parsed.clearedTopics === 'object' ? parsed.clearedTopics : {},
    extraDrills: parsed.extraDrills && typeof parsed.extraDrills === 'object' ? parsed.extraDrills : {},
    progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
    toolMastery: parsed.toolMastery && typeof parsed.toolMastery === 'object' ? parsed.toolMastery : {},
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
  };
}

function findGlossary(glossary: GlossaryEntry[], toolLabel: string): GlossaryEntry | undefined {
  const lower = toolLabel.toLowerCase();
  return glossary.find((entry) => {
    const k = entry.key.toLowerCase();
    if (k === lower) return true;
    const stripped = k.replace(/\([^)]*\)/g, '').replace(/\{.*\}/g, '').trim();
    return stripped.length >= 2 && lower.includes(stripped);
  });
}

function buildToolHints(
  tools: string[],
  variantIndex: number,
  toolMastery: Record<string, number>,
  glossary: GlossaryEntry[]
): ToolHint[] {
  return tools.map((label) => {
    const entry = findGlossary(glossary, label);
    if (!entry) {
      return { label, level: 'none', what: null, how: null, where: null, shortRecall: null };
    }
    const uses = toolMastery[entry.key] ?? 0;
    if (variantIndex >= 3 || uses >= 3) {
      return { label, level: 'none', what: null, how: null, where: null, shortRecall: null };
    }
    if (uses >= 1 || variantIndex === 2) {
      return {
        label,
        level: 'short',
        what: null,
        how: null,
        where: null,
        shortRecall: entry.shortRecall,
      };
    }
    return {
      label,
      level: 'full',
      what: entry.what,
      how: entry.how,
      where: entry.where,
      shortRecall: entry.shortRecall,
    };
  });
}

export function buildTopicsFromStore(
  rawTopics: RawTopic[],
  glossary: GlossaryEntry[],
  state: PersistedState
): { topics: TopicData[]; specializationUnlocked: boolean } {
  const coreRaw = rawTopics.filter((t) => t.phase === 'Core C');
  const specializationUnlocked =
    coreRaw.length > 0 && coreRaw.every((t) => Boolean(state.clearedTopics[t.orderIndex]));

  const topics: TopicData[] = rawTopics.map((rt) => {
    const challenges: RawChallenge[] = [
      rt.initialChallenge,
      ...(rt.presetDrills ?? []),
      ...(state.extraDrills[rt.orderIndex] ?? []),
    ];

    const tasks: TaskData[] = challenges.map((ch, idx) => {
      const variantIndex = idx + 1;
      const key = taskKey(rt.orderIndex, variantIndex);
      const prog = state.progress[key] ?? {
        status: 'READY' as TaskStatus,
        attempts: 0,
        optimizeAttempts: 0,
        stuckLevel: 0,
        currentCode: ch.starterCode,
        lastFeedback: null,
        updatedAt: '',
      };

      const unlockedRef =
        prog.status === 'LOCKED_REWRITE' ||
        prog.status === 'PASS_SUBOPTIMAL' ||
        prog.status === 'PASS_OPTIMAL';

      const stuckLevel = prog.stuckLevel ?? 0;

      return {
        id: rt.orderIndex * 1000 + variantIndex,
        topicId: rt.orderIndex,
        variantIndex,
        title: ch.title,
        textbookRef: ch.textbookRef ?? rt.textbookRef,
        howItWorks: ch.howItWorks,
        tools: ch.tools,
        toolHints: buildToolHints(ch.tools, variantIndex, state.toolMastery, glossary),
        recommendedTools: ch.recommendedTools,
        taskPrompt: ch.taskPrompt,
        checkpoints: ch.checkpoints,
        revealedHints: {
          toolHint: stuckLevel >= 1 ? ch.hints.toolHint : null,
          shapeHint: stuckLevel >= 2 ? ch.hints.shapeHint : null,
          partialSkeleton: stuckLevel >= 3 ? ch.hints.partialSkeleton : null,
        },
        workedExample: variantIndex === 1 ? ch.workedExample : null,
        expectedOutputPreview: ch.expectedOutputPreview,
        needsStdin: ch.testCases.some((tc) => tc.stdin.trim().length > 0),
        starterCode: ch.starterCode,
        sampleTestCases: ch.testCases.slice(0, 2),
        totalTestCount: ch.testCases.length,
        testCases: ch.testCases,
        workingSolution: ch.workingSolution,
        optimalSolution: ch.optimalSolution,
        optimalRationale: ch.optimalRationale,
        progress: {
          status: prog.status,
          attempts: prog.attempts,
          optimizeAttempts: prog.optimizeAttempts,
          stuckLevel,
          currentCode: prog.currentCode ?? ch.starterCode,
          lastFeedback: prog.lastFeedback,
        },
        referenceCode: unlockedRef
          ? prog.status === 'LOCKED_REWRITE'
            ? ch.workingSolution
            : ch.optimalSolution
          : null,
        referenceRationale: unlockedRef ? ch.optimalRationale : null,
      };
    });

    return {
      id: rt.orderIndex,
      trackId: 1,
      orderIndex: rt.orderIndex,
      phase: rt.phase,
      title: rt.title,
      textbookRef: rt.textbookRef,
      howItWorks: rt.howItWorks,
      lessonSummary: rt.lessonSummary,
      visual: rt.visual,
      tools: rt.tools,
      cleared: Boolean(state.clearedTopics[rt.orderIndex]),
      locked: rt.phase === 'Specialization' && !specializationUnlocked,
      tasks,
    };
  });

  return { topics, specializationUnlocked };
}

export function computeRecentWork(
  topics: TopicData[],
  state: PersistedState
): { hasStarted: boolean; recentWork: RecentWork | null } {
  const candidates: Array<{
    topic: TopicData;
    task: TaskData;
    updatedAt: string;
  }> = [];

  for (const tp of topics) {
    for (const tk of tp.tasks) {
      const p = state.progress[taskKey(tp.orderIndex, tk.variantIndex)];
      const touched =
        tk.variantIndex > 1 ||
        tk.progress.status !== 'READY' ||
        tk.progress.attempts > 0 ||
        tk.progress.stuckLevel > 0 ||
        tk.progress.currentCode !== tk.starterCode;
      if (touched) {
        candidates.push({
          topic: tp,
          task: tk,
          updatedAt: p?.updatedAt || new Date().toISOString(),
        });
      }
    }
  }

  if (candidates.length === 0) {
    return { hasStarted: false, recentWork: null };
  }

  candidates.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const top = candidates[0];
  const st = top.task.progress.status;
  const fb = top.task.progress.lastFeedback;

  let nextAction = `Action: Complete and submit Drill #${top.task.variantIndex}`;
  if (st === 'LOCKED_REWRITE') {
    nextAction = `Action: Rewrite working solution from memory and submit Drill #${top.task.variantIndex}`;
  } else if (st === 'FAIL_RETRY') {
    if (fb?.suite && fb.suite.compiled === false) {
      nextAction = `Action: Fix compiler syntax error and submit Drill #${top.task.variantIndex}`;
    } else {
      nextAction = `Action: Fix logic error (Attempt ${top.task.progress.attempts}/3) and resubmit Drill #${top.task.variantIndex}`;
    }
  } else if (st === 'PASS_SUBOPTIMAL') {
    nextAction = `Action: Refactor Drill #${top.task.variantIndex} to optimal or advance to the next topic`;
  } else if (st === 'PASS_OPTIMAL') {
    nextAction = `Action: Practice another drill or advance from Topic ${top.topic.orderIndex}`;
  } else if (top.task.progress.currentCode !== top.task.starterCode) {
    nextAction = `Action: Run Local and submit Drill #${top.task.variantIndex}`;
  }

  const coreTopics = topics.filter((t) => t.phase === 'Core C');
  const clearedCoreTopics = coreTopics.filter((t) => t.cleared).length;

  return {
    hasStarted: true,
    recentWork: {
      trackId: 1,
      trackTitle: 'C Systems & Foundations',
      topicId: top.topic.id,
      topicOrder: top.topic.orderIndex,
      topicTitle: top.topic.title,
      taskId: top.task.id,
      variantIndex: top.task.variantIndex,
      status: st,
      nextAction,
      clearedCoreTopics,
      totalCoreTopics: coreTopics.length,
      updatedAt: top.updatedAt.slice(0, 19).replace('T', ' '),
    },
  };
}
