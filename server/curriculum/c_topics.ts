import { CHAPTERS_CORE } from './chapters_core.js';
import { CHAPTERS_FOUNDATIONS } from './chapters_foundations.js';
import { CHAPTERS_SPECIALIZATION } from './chapters_specialization.js';
import { CHAPTERS_SYSTEMS } from './chapters_systems.js';
import type { CurriculumTopic } from './types.js';

export * from './types.js';

export const C_TOPICS: CurriculumTopic[] = [
  ...CHAPTERS_FOUNDATIONS,
  ...CHAPTERS_CORE,
  ...CHAPTERS_SYSTEMS,
  ...CHAPTERS_SPECIALIZATION,
];
