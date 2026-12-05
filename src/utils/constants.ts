export const APP_NAME = 'GradFlow Education Cloud';
export const APP_TAGLINE = 'Less paperwork. Better teaching. More connected learning.';

export const FIELD_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  NAME_MAX: 120,
  SCHOOL_NAME_MAX: 160,
  SCHOOL_CODE_MAX: 32,
  COMMENT_MAX: 500,
  TOPIC_MAX: 160,
  OBJECTIVES_MAX: 1200,
  ACTIVITIES_MAX: 2000,
  MATERIALS_MAX: 600,
  PROMPT_MAX: 800,
  EXPLANATION_MAX: 800,
  RESOURCE_SUMMARY_MAX: 500,
  RESOURCE_BODY_MAX: 4000,
  MESSAGE_MAX: 1500,
};

export interface GradeBoundary {
  grade: string;
  minScore: number;
  descriptor: string;
}

export const ZIMSEC_O_LEVEL_SCALE: GradeBoundary[] = [
  { grade: 'A', minScore: 75, descriptor: 'Distinction' },
  { grade: 'B', minScore: 65, descriptor: 'Merit' },
  { grade: 'C', minScore: 55, descriptor: 'Credit' },
  { grade: 'D', minScore: 45, descriptor: 'Satisfactory' },
  { grade: 'E', minScore: 40, descriptor: 'Pass' },
  { grade: 'U', minScore: 0, descriptor: 'Ungraded' },
];

export const DEFAULT_GRADING_RULE_VERSION = 'ZIMSEC-2026-v1';

export const COURSEWORK_WEIGHT = 0.3;
export const EXAM_WEIGHT = 0.7;

export const LEVELS = ['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Lower 6', 'Upper 6'] as const;
export const TERMS = ['Term 1', 'Term 2', 'Term 3'] as const;
export const CURRICULA = ['ZIMSEC', 'Cambridge', 'IB', 'Hybrid'] as const;
