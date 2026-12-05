import {
  COURSEWORK_WEIGHT,
  DEFAULT_GRADING_RULE_VERSION,
  EXAM_WEIGHT,
  ZIMSEC_O_LEVEL_SCALE,
  type GradeBoundary,
} from '../../utils/constants';
import type { MarkRecord } from '../../types/gradflow';

export interface GradeCalculationInput {
  coursework: number;
  exam: number;
  absent?: boolean;
  scale?: GradeBoundary[];
  ruleVersion?: string;
}

export interface GradeCalculationResult {
  total: number;
  grade: string;
  descriptor: string;
  ruleVersion: string;
}

export function calculateSubjectGrade(input: GradeCalculationInput): GradeCalculationResult {
  const scale = input.scale ?? ZIMSEC_O_LEVEL_SCALE;
  const ruleVersion = input.ruleVersion ?? DEFAULT_GRADING_RULE_VERSION;

  if (input.absent) {
    return {
      total: 0,
      grade: 'ABS',
      descriptor: 'Absent',
      ruleVersion,
    };
  }

  const cw = Math.min(100, Math.max(0, Number(input.coursework) || 0));
  const ex = Math.min(100, Math.max(0, Number(input.exam) || 0));
  const weighted = cw * COURSEWORK_WEIGHT + ex * EXAM_WEIGHT;
  const total = Math.round(weighted);

  const matched = scale.find((b) => total >= b.minScore) ?? scale[scale.length - 1];
  return {
    total,
    grade: matched.grade,
    descriptor: matched.descriptor,
    ruleVersion,
  };
}

export interface ClassPerformanceSummary {
  totalEntries: number;
  presentEntries: number;
  absentEntries: number;
  meanScore: number;
  passCount: number;
  passRate: number;
  distinctionCount: number;
  gradeDistribution: Record<string, number>;
}

export function summarizeMarks(marks: MarkRecord[]): ClassPerformanceSummary {
  const distribution: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0, U: 0, ABS: 0 };
  let sum = 0;
  let present = 0;
  let absent = 0;
  let passCount = 0;
  let distinctionCount = 0;

  for (const m of marks) {
    const g = m.absent ? 'ABS' : m.grade;
    distribution[g] = (distribution[g] || 0) + 1;

    if (m.absent) {
      absent += 1;
    } else {
      present += 1;
      sum += m.total;
      if (m.total >= 50 || ['A', 'B', 'C', 'D', 'E'].includes(m.grade)) {
        passCount += 1;
      }
      if (m.grade === 'A') {
        distinctionCount += 1;
      }
    }
  }

  return {
    totalEntries: marks.length,
    presentEntries: present,
    absentEntries: absent,
    meanScore: present > 0 ? Math.round((sum / present) * 10) / 10 : 0,
    passCount,
    passRate: present > 0 ? Math.round((passCount / present) * 100) : 0,
    distinctionCount,
    gradeDistribution: distribution,
  };
}
