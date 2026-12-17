export interface TestCase {
  stdin: string;
  expectedStdout: string;
  description: string;
}

export interface StuckHints {
  toolHint: string;
  shapeHint: string;
  partialSkeleton: string;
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

export interface TopicChallenge {
  title: string;
  textbookRef?: string;
  howItWorks: string;
  tools: string[];
  recommendedTools: string[];
  taskPrompt: string;
  checkpoints: string[];
  hints: StuckHints;
  workedExample: WorkedExample | null;
  expectedOutputPreview: string;
  starterCode: string;
  testCases: TestCase[];
  workingSolution: string;
  optimalSolution: string;
  optimalRationale: string;
}

export interface CurriculumTopic {
  orderIndex: number;
  phase: 'Core C' | 'Specialization';
  title: string;
  textbookRef: string;
  howItWorks: string;
  lessonSummary: string[];
  visual: ConceptVisual;
  tools: string[];
  initialChallenge: TopicChallenge;
  presetDrills: TopicChallenge[];
}

export const EMPTY_EDITOR = '';

export const SKELETON_ONLY = `#include <stdio.h>

int main(void) {

    return 0;
}
`;
