import { auth } from './firebase';
import type { DifficultyLevel } from '../types/gradflow';

async function getBearerHeader(): Promise<Record<string, string>> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) {
    throw new Error('Please sign in to use AI-assisted drafting.');
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function draftReportComment(metrics: {
  subjectName: string;
  term: string;
  coursework: number;
  exam: number;
  total: number;
  grade: string;
  absent: boolean;
}): Promise<string> {
  const headers = await getBearerHeader();
  const res = await fetch('/api/ai/report-comment', {
    method: 'POST',
    headers,
    body: JSON.stringify(metrics),
  });
  const data = (await res.json()) as { comment?: string; error?: string };
  if (!res.ok || !data.comment) {
    throw new Error(data.error || 'Unable to generate report comment draft.');
  }
  return data.comment;
}

export interface DraftedQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export async function generateQuestionDrafts(input: {
  subjectName: string;
  topic: string;
  level: string;
  difficulty: DifficultyLevel;
  count: number;
}): Promise<DraftedQuestion[]> {
  const headers = await getBearerHeader();
  const res = await fetch('/api/ai/generate-questions', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const data = (await res.json()) as { questions?: DraftedQuestion[]; error?: string };
  if (!res.ok || !Array.isArray(data.questions)) {
    throw new Error(data.error || 'Unable to generate question drafts.');
  }
  return data.questions;
}

export async function gradeQuizOnServer(
  items: Array<{ id: string; correctIndex: number }>,
  answers: number[]
): Promise<{
  score: number;
  totalQuestions: number;
  percentage: number;
}> {
  const headers = await getBearerHeader();
  const res = await fetch('/api/assessments/grade', {
    method: 'POST',
    headers,
    body: JSON.stringify({ items, answers }),
  });
  const data = (await res.json()) as {
    score?: number;
    totalQuestions?: number;
    percentage?: number;
    error?: string;
  };
  if (!res.ok || typeof data.score !== 'number') {
    throw new Error(data.error || 'Server quiz grading failed.');
  }
  return {
    score: data.score,
    totalQuestions: data.totalQuestions ?? items.length,
    percentage: data.percentage ?? 0,
  };
}
