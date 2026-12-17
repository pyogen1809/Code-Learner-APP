export type TaskStatus =
  | 'READY'
  | 'FAIL_RETRY'
  | 'LOCKED_REWRITE'
  | 'PASS_SUBOPTIMAL'
  | 'PASS_OPTIMAL';

export interface TrackSummary {
  id: number;
  slug: string;
  title: string;
  language: string;
  description: string;
}

export interface TestCase {
  stdin: string;
  expectedStdout: string;
  description: string;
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
  backend: string;
  compiled: boolean;
  warnings: string;
  compilerError: string;
  allPassed: boolean;
  durationMs: number;
  results: TestCaseResult[];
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

export interface ToolHint {
  label: string;
  level: 'full' | 'short' | 'none';
  what: string | null;
  how: string | null;
  where: string | null;
  shortRecall: string | null;
}

export interface RevealedHints {
  toolHint: string | null;
  shapeHint: string | null;
  partialSkeleton: string | null;
}

export interface WorkedExample {
  code: string;
  prompt: string;
  expectedOutput: string;
}

export type VisualMode =
  | 'pipeline'
  | 'memory'
  | 'flow'
  | 'array'
  | 'pointer'
  | 'bits'
  | 'struct_heap'
  | 'pid';

export interface VisualMemoryCell {
  name: string;
  type: string;
  value: string;
  address?: string;
  changed?: boolean;
  pointsTo?: string;
  freed?: boolean;
}

export interface VisualBitRow {
  label: string;
  bits: string;
  highlightMask?: string;
}

export interface VisualArrayCell {
  index: string;
  value: string;
  active?: boolean;
  highlight?: 'read' | 'write' | 'null';
}

export interface AnimationFrame {
  activeLine: number;
  caption: string;
  stdout?: string;
  memory?: VisualMemoryCell[];
  arrayCells?: VisualArrayCell[];
  bits?: VisualBitRow[];
  flowStage?: string;
  pidState?: {
    tick: number;
    setpoint: number;
    pv: number;
    p: number;
    i: number;
    d: number;
    output: number;
  };
}

export interface ConceptVisual {
  title: string;
  mode: VisualMode;
  codeSnippet: string;
  frames: AnimationFrame[];
}

export interface TaskData {
  id: number;
  topicId: number;
  variantIndex: number;
  title: string;
  textbookRef?: string;
  howItWorks: string;
  tools: string[];
  toolHints: ToolHint[];
  recommendedTools: string[];
  taskPrompt: string;
  checkpoints: string[];
  revealedHints: RevealedHints;
  workedExample: WorkedExample | null;
  expectedOutputPreview: string;
  needsStdin: boolean;
  starterCode: string;
  sampleTestCases: TestCase[];
  totalTestCount: number;
  testCases: TestCase[];
  workingSolution: string;
  optimalSolution: string;
  optimalRationale: string;
  progress: {
    status: TaskStatus;
    attempts: number;
    optimizeAttempts: number;
    stuckLevel: number;
    currentCode: string;
    lastFeedback: EvaluationOutcome | null;
  };
  referenceCode: string | null;
  referenceRationale: string | null;
}

export interface TopicData {
  id: number;
  trackId: number;
  orderIndex: number;
  phase: 'Core C' | 'Specialization';
  title: string;
  textbookRef: string;
  howItWorks: string;
  lessonSummary: string[];
  visual: ConceptVisual;
  tools: string[];
  cleared: boolean;
  locked: boolean;
  tasks: TaskData[];
}

export interface RunResult {
  backend: string;
  compiled: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
  warnings: string;
  beginnerTip: string | null;
  timedOut: boolean;
  durationMs: number;
}

export interface CrashNote {
  id: number;
  task_id: number | null;
  task_title: string;
  note: string;
  created_at: string;
}

export interface RecentWork {
  trackId: number;
  trackTitle: string;
  topicId: number;
  topicOrder: number;
  topicTitle: string;
  taskId: number;
  variantIndex: number;
  status: TaskStatus;
  nextAction: string;
  clearedCoreTopics: number;
  totalCoreTopics: number;
  updatedAt: string;
}
