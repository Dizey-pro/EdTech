import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../services/firebase';
import type { QuestionItem, Quiz, QuizAttempt } from '../../types/gradflow';
import { FIELD_LIMITS } from '../../utils/constants';
import { generateDocId, truncateText } from '../../utils/validators';

export async function fetchQuestions(schoolId: string): Promise<QuestionItem[]> {
  const path = `schools/${schoolId}/questions`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'questions'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuestionItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createQuestionItem(
  schoolId: string,
  authorUid: string,
  input: Omit<QuestionItem, 'id' | 'schoolId' | 'authorUid' | 'createdAt' | 'updatedAt'>
): Promise<QuestionItem> {
  const id = generateDocId('qst');
  const path = `schools/${schoolId}/questions/${id}`;
  const cleanOptions = input.options.slice(0, 6).map((o) => truncateText(o, 240));
  const safeCorrect = Math.min(Math.max(0, input.correctIndex), cleanOptions.length - 1);

  try {
    const payload = {
      schoolId,
      authorUid,
      subjectName: truncateText(input.subjectName, 100),
      topic: truncateText(input.topic, 120),
      level: truncateText(input.level, 32),
      difficulty: input.difficulty,
      type: input.type,
      prompt: truncateText(input.prompt, FIELD_LIMITS.PROMPT_MAX),
      options: cleanOptions,
      correctIndex: safeCorrect,
      explanation: truncateText(input.explanation, FIELD_LIMITS.EXPLANATION_MAX),
      approved: input.approved,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'schools', schoolId, 'questions', id), payload);
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function approveQuestionItem(schoolId: string, questionId: string, approved: boolean): Promise<void> {
  const path = `schools/${schoolId}/questions/${questionId}`;
  try {
    await updateDoc(doc(db, 'schools', schoolId, 'questions', questionId), {
      approved,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchQuizzes(schoolId: string): Promise<Quiz[]> {
  const path = `schools/${schoolId}/quizzes`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'quizzes'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Quiz, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createQuiz(
  schoolId: string,
  authorUid: string,
  input: Omit<Quiz, 'id' | 'schoolId' | 'authorUid' | 'createdAt' | 'updatedAt'>
): Promise<Quiz> {
  const id = generateDocId('qz');
  const path = `schools/${schoolId}/quizzes/${id}`;
  try {
    const payload = {
      schoolId,
      authorUid,
      title: truncateText(input.title, 140),
      subjectName: truncateText(input.subjectName, 100),
      classId: input.classId,
      dueDate: truncateText(input.dueDate, 32),
      maxAttempts: Math.min(20, Math.max(1, Math.round(input.maxAttempts))),
      questionIds: input.questionIds.slice(0, 50),
      published: input.published,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'schools', schoolId, 'quizzes', id), payload);
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleQuizPublished(schoolId: string, quizId: string, published: boolean): Promise<void> {
  const path = `schools/${schoolId}/quizzes/${quizId}`;
  try {
    await updateDoc(doc(db, 'schools', schoolId, 'quizzes', quizId), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAttempts(schoolId: string): Promise<QuizAttempt[]> {
  const path = `schools/${schoolId}/attempts`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'attempts'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuizAttempt, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordQuizAttempt(
  schoolId: string,
  attempt: Omit<QuizAttempt, 'id' | 'schoolId' | 'submittedAt'>
): Promise<QuizAttempt> {
  const id = generateDocId('att');
  const path = `schools/${schoolId}/attempts/${id}`;
  try {
    const payload = {
      schoolId,
      quizId: attempt.quizId,
      studentUid: attempt.studentUid,
      studentName: truncateText(attempt.studentName, FIELD_LIMITS.NAME_MAX),
      answers: attempt.answers.slice(0, 50),
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      percentage: attempt.percentage,
      submittedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'schools', schoolId, 'attempts', id), payload);
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
