import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  MarkRecord,
  MarkStatus,
  StudentPrivateContact,
  StudentRecord,
  TermName,
} from '../types/gradflow';
import { FIELD_LIMITS } from '../utils/constants';
import { clampScore, generateDocId, sanitizeId, truncateText } from '../utils/validators';
import { calculateSubjectGrade } from '../modules/reports/GradeCalculator';

export async function fetchStudents(
  schoolId: string,
  filter?: { role?: 'admin' | 'teacher' | 'student' | 'parent'; uid?: string }
): Promise<StudentRecord[]> {
  const path = `schools/${schoolId}/students`;
  try {
    let q = query(collection(db, 'schools', schoolId, 'students'), limit(100));
    if (filter?.role === 'student' && filter.uid) {
      q = query(collection(db, 'schools', schoolId, 'students'), where('studentUid', '==', filter.uid), limit(100));
    } else if (filter?.role === 'parent' && filter.uid) {
      q = query(collection(db, 'schools', schoolId, 'students'), where('parentUid', '==', filter.uid), limit(100));
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStudent(
  schoolId: string,
  actorUid: string,
  input: {
    admissionNo: string;
    fullName: string;
    classId: string;
    className: string;
    gender: 'Female' | 'Male' | 'Other';
    attendanceRate: number;
    guardianName: string;
    guardianPhone?: string;
    guardianEmail?: string;
  }
): Promise<StudentRecord> {
  const studentId = generateDocId('stu');
  const path = `schools/${schoolId}/students/${studentId}`;
  try {
    const payload = {
      schoolId,
      admissionNo: sanitizeId(input.admissionNo).slice(0, 32) || studentId.slice(0, 12),
      fullName: truncateText(input.fullName, FIELD_LIMITS.NAME_MAX),
      classId: sanitizeId(input.classId),
      className: truncateText(input.className, 64),
      gender: input.gender,
      status: 'active' as const,
      attendanceRate: clampScore(input.attendanceRate),
      createdBy: actorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'schools', schoolId, 'students', studentId), payload);

    await setDoc(doc(db, 'schools', schoolId, 'students', studentId, 'private', 'contact'), {
      schoolId,
      guardianName: truncateText(input.guardianName || 'Parent / Guardian', FIELD_LIMITS.NAME_MAX),
      guardianPhone: truncateText(input.guardianPhone || '', 32),
      guardianEmail: truncateText(input.guardianEmail || '', 254),
      updatedAt: serverTimestamp(),
    });

    return { id: studentId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchStudentContact(schoolId: string, studentId: string): Promise<StudentPrivateContact | null> {
  const path = `schools/${schoolId}/students/${studentId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'schools', schoolId, 'students', studentId, 'private', 'contact'));
    return snap.exists() ? (snap.data() as StudentPrivateContact) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function removeStudent(schoolId: string, studentId: string): Promise<void> {
  const path = `schools/${schoolId}/students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'students', studentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateStudentRecord(
  schoolId: string,
  studentId: string,
  updates: {
    admissionNo: string;
    fullName: string;
    classId: string;
    className: string;
    gender: 'Female' | 'Male' | 'Other';
    status: 'active' | 'suspended' | 'graduated' | 'transferred';
    attendanceRate: number;
    guardianName?: string;
    guardianPhone?: string;
    guardianEmail?: string;
  }
): Promise<void> {
  const path = `schools/${schoolId}/students/${studentId}`;
  try {
    await updateDoc(doc(db, 'schools', schoolId, 'students', studentId), {
      admissionNo: sanitizeId(updates.admissionNo).slice(0, 32) || studentId.slice(0, 12),
      fullName: truncateText(updates.fullName, FIELD_LIMITS.NAME_MAX),
      classId: sanitizeId(updates.classId),
      className: truncateText(updates.className, 64),
      gender: updates.gender,
      status: updates.status,
      attendanceRate: clampScore(updates.attendanceRate),
      updatedAt: serverTimestamp(),
    });

    if (updates.guardianName !== undefined) {
      await setDoc(doc(db, 'schools', schoolId, 'students', studentId, 'private', 'contact'), {
        schoolId,
        guardianName: truncateText(updates.guardianName || 'Parent / Guardian', FIELD_LIMITS.NAME_MAX),
        guardianPhone: truncateText(updates.guardianPhone || '', 32),
        guardianEmail: truncateText(updates.guardianEmail || '', 254),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchMarks(
  schoolId: string,
  onlyPublished = false,
  filter?: { role?: 'admin' | 'teacher' | 'student' | 'parent'; uid?: string }
): Promise<MarkRecord[]> {
  const path = `schools/${schoolId}/marks`;
  try {
    let q = query(collection(db, 'schools', schoolId, 'marks'), limit(100));
    if (filter?.role === 'student' && filter.uid) {
      q = query(
        collection(db, 'schools', schoolId, 'marks'),
        where('status', '==', 'published'),
        where('studentUid', '==', filter.uid),
        limit(100)
      );
    } else if (filter?.role === 'parent' && filter.uid) {
      q = query(
        collection(db, 'schools', schoolId, 'marks'),
        where('status', '==', 'published'),
        where('parentUid', '==', filter.uid),
        limit(100)
      );
    } else if (onlyPublished) {
      q = query(collection(db, 'schools', schoolId, 'marks'), where('status', '==', 'published'), limit(100));
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MarkRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertMarkRecord(params: {
  schoolId: string;
  actorUid: string;
  markId?: string;
  studentId: string;
  studentName: string;
  studentUid?: string;
  parentUid?: string;
  classId: string;
  subjectId: string;
  subjectName: string;
  term: TermName;
  academicYear: string;
  coursework: number;
  exam: number;
  absent: boolean;
  status: MarkStatus;
  ruleVersion: string;
  teacherComment?: string;
}): Promise<MarkRecord> {
  const id = params.markId || generateDocId('mrk');
  const path = `schools/${params.schoolId}/marks/${id}`;
  const cw = clampScore(params.coursework);
  const ex = clampScore(params.exam);
  const calc = calculateSubjectGrade({ coursework: cw, exam: ex, absent: params.absent });

  try {
    const ref = doc(db, 'schools', params.schoolId, 'marks', id);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      await updateDoc(ref, {
        coursework: cw,
        exam: ex,
        total: calc.total,
        grade: calc.grade,
        ruleVersion: truncateText(params.ruleVersion, 32),
        status: params.status,
        absent: params.absent,
        teacherComment: truncateText(params.teacherComment || '', FIELD_LIMITS.COMMENT_MAX),
        updatedBy: params.actorUid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        schoolId: params.schoolId,
        studentId: params.studentId,
        studentName: truncateText(params.studentName, FIELD_LIMITS.NAME_MAX),
        ...(params.studentUid ? { studentUid: params.studentUid } : {}),
        ...(params.parentUid ? { parentUid: params.parentUid } : {}),
        classId: params.classId,
        subjectId: params.subjectId,
        subjectName: truncateText(params.subjectName, 100),
        term: params.term,
        academicYear: truncateText(params.academicYear, 16),
        coursework: cw,
        exam: ex,
        total: calc.total,
        grade: calc.grade,
        ruleVersion: truncateText(params.ruleVersion, 32),
        status: params.status,
        absent: params.absent,
        teacherComment: truncateText(params.teacherComment || '', FIELD_LIMITS.COMMENT_MAX),
        updatedBy: params.actorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id,
      schoolId: params.schoolId,
      studentId: params.studentId,
      studentName: params.studentName,
      classId: params.classId,
      subjectId: params.subjectId,
      subjectName: params.subjectName,
      term: params.term,
      academicYear: params.academicYear,
      coursework: cw,
      exam: ex,
      total: calc.total,
      grade: calc.grade,
      ruleVersion: params.ruleVersion,
      status: params.status,
      absent: params.absent,
      teacherComment: params.teacherComment,
      updatedBy: params.actorUid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
