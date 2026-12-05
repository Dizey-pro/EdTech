import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AuditLog,
  Classroom,
  CurriculumType,
  School,
  SchoolMember,
  SubjectRecord,
  TermName,
  UserRole,
} from '../types/gradflow';
import { DEFAULT_GRADING_RULE_VERSION, FIELD_LIMITS } from '../utils/constants';
import { generateDocId, sanitizeId, truncateText } from '../utils/validators';
import { updateActiveSchool } from './authService';

export async function createSchoolWorkspace(params: {
  ownerUid: string;
  ownerName: string;
  name: string;
  code: string;
  country: string;
  curriculum: CurriculumType;
  currentTerm: TermName;
  academicYear: string;
}): Promise<School> {
  const schoolId = generateDocId('sch');
  const cleanName = truncateText(params.name, FIELD_LIMITS.SCHOOL_NAME_MAX);
  const cleanCode = sanitizeId(params.code).slice(0, FIELD_LIMITS.SCHOOL_CODE_MAX) || 'SCH01';
  const cleanOwnerName = truncateText(params.ownerName, FIELD_LIMITS.NAME_MAX);

  try {
    const schoolRef = doc(db, 'schools', schoolId);
    const schoolData = {
      name: cleanName,
      code: cleanCode,
      country: truncateText(params.country || 'Zimbabwe', 80),
      curriculum: params.curriculum,
      ownerId: params.ownerUid,
      currentTerm: params.currentTerm,
      academicYear: truncateText(params.academicYear || '2026', 16),
      gradingRuleVersion: DEFAULT_GRADING_RULE_VERSION,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(schoolRef, schoolData);

    const memberRef = doc(db, 'schools', schoolId, 'members', params.ownerUid);
    await setDoc(memberRef, {
      uid: params.ownerUid,
      schoolId,
      role: 'admin' as UserRole,
      displayName: cleanOwnerName,
      department: 'Administration',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await updateActiveSchool(params.ownerUid, schoolId);

    const snap = await getDoc(schoolRef);
    return { id: schoolId, ...(snap.data() as Omit<School, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `schools/${schoolId}`);
  }
}

export async function fetchMySchools(uid: string): Promise<School[]> {
  try {
    const q = query(collection(db, 'schools'), where('ownerId', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<School, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'schools');
  }
}

export async function fetchSchoolById(schoolId: string): Promise<School | null> {
  const path = `schools/${schoolId}`;
  try {
    const snap = await getDoc(doc(db, 'schools', schoolId));
    return snap.exists() ? { id: snap.id, ...(snap.data() as Omit<School, 'id'>) } : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateSchoolSettings(
  schoolId: string,
  updates: Pick<School, 'name' | 'code' | 'country' | 'curriculum' | 'currentTerm' | 'academicYear' | 'gradingRuleVersion'>
): Promise<void> {
  const path = `schools/${schoolId}`;
  try {
    await updateDoc(doc(db, 'schools', schoolId), {
      name: truncateText(updates.name, FIELD_LIMITS.SCHOOL_NAME_MAX),
      code: sanitizeId(updates.code).slice(0, FIELD_LIMITS.SCHOOL_CODE_MAX),
      country: truncateText(updates.country, 80),
      curriculum: updates.curriculum,
      currentTerm: updates.currentTerm,
      academicYear: truncateText(updates.academicYear, 16),
      gradingRuleVersion: truncateText(updates.gradingRuleVersion, 32),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchSchoolMembers(schoolId: string): Promise<SchoolMember[]> {
  const path = `schools/${schoolId}/members`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'members'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolMember, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertSchoolMember(
  schoolId: string,
  member: { uid: string; role: UserRole; displayName: string; department?: string }
): Promise<void> {
  const cleanUid = sanitizeId(member.uid);
  const path = `schools/${schoolId}/members/${cleanUid}`;
  try {
    const ref = doc(db, 'schools', schoolId, 'members', cleanUid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        role: member.role,
        displayName: truncateText(member.displayName, FIELD_LIMITS.NAME_MAX),
        department: truncateText(member.department || 'Faculty', 80),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: cleanUid,
        schoolId,
        role: member.role,
        displayName: truncateText(member.displayName, FIELD_LIMITS.NAME_MAX),
        department: truncateText(member.department || 'Faculty', 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSchoolMember(schoolId: string, memberUid: string): Promise<void> {
  const path = `schools/${schoolId}/members/${memberUid}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'members', memberUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchClasses(schoolId: string): Promise<Classroom[]> {
  const path = `schools/${schoolId}/classes`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'classes'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Classroom, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createClassroom(
  schoolId: string,
  input: Omit<Classroom, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
): Promise<Classroom> {
  const id = generateDocId('cls');
  const path = `schools/${schoolId}/classes/${id}`;
  try {
    const ref = doc(db, 'schools', schoolId, 'classes', id);
    await setDoc(ref, {
      schoolId,
      name: truncateText(input.name, 64),
      level: truncateText(input.level, 32),
      stream: truncateText(input.stream, 32),
      teacherName: truncateText(input.teacherName, FIELD_LIMITS.NAME_MAX),
      capacity: Math.min(200, Math.max(1, Math.round(input.capacity))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, schoolId, ...input };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSubjects(schoolId: string): Promise<SubjectRecord[]> {
  const path = `schools/${schoolId}/subjects`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'subjects'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubjectRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSubject(
  schoolId: string,
  input: Omit<SubjectRecord, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
): Promise<SubjectRecord> {
  const id = generateDocId('sub');
  const path = `schools/${schoolId}/subjects/${id}`;
  try {
    const ref = doc(db, 'schools', schoolId, 'subjects', id);
    await setDoc(ref, {
      schoolId,
      code: truncateText(input.code, 24),
      name: truncateText(input.name, 100),
      department: truncateText(input.department, 64),
      level: truncateText(input.level, 32),
      teacherName: truncateText(input.teacherName, FIELD_LIMITS.NAME_MAX),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, schoolId, ...input };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteClassroom(schoolId: string, classId: string): Promise<void> {
  const path = `schools/${schoolId}/classes/${classId}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'classes', classId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteSubject(schoolId: string, subjectId: string): Promise<void> {
  const path = `schools/${schoolId}/subjects/${subjectId}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'subjects', subjectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function appendAuditLog(
  schoolId: string,
  entry: Omit<AuditLog, 'id' | 'schoolId' | 'createdAt'>
): Promise<void> {
  const id = generateDocId('aud');
  const path = `schools/${schoolId}/auditLogs/${id}`;
  try {
    await setDoc(doc(db, 'schools', schoolId, 'auditLogs', id), {
      schoolId,
      actorUid: entry.actorUid,
      actorName: truncateText(entry.actorName, FIELD_LIMITS.NAME_MAX),
      action: truncateText(entry.action, 64),
      targetType: truncateText(entry.targetType, 64),
      targetId: truncateText(entry.targetId, FIELD_LIMITS.ID_MAX),
      summary: truncateText(entry.summary, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAuditLogs(schoolId: string): Promise<AuditLog[]> {
  const path = `schools/${schoolId}/auditLogs`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLog, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Seeds a realistic Zimbabwean secondary school workspace (Zambezi Heritage College)
 * strictly on explicit user trigger so first-time users can evaluate every module end-to-end.
 */
export async function seedSampleSchoolWorkspace(ownerUid: string, ownerName: string): Promise<School> {
  const school = await createSchoolWorkspace({
    ownerUid,
    ownerName,
    name: 'Zambezi Heritage College',
    code: 'ZHC-HRE',
    country: 'Zimbabwe',
    curriculum: 'ZIMSEC',
    currentTerm: 'Term 2',
    academicYear: '2026',
  });

  const schoolId = school.id;
  const batch = writeBatch(db);

  // 2 classes
  const cls4A = 'cls_form4a';
  const clsL6S = 'cls_lower6_sci';
  batch.set(doc(db, 'schools', schoolId, 'classes', cls4A), {
    schoolId,
    name: 'Form 4A',
    level: 'Form 4',
    stream: 'Sciences',
    teacherName: 'Mrs. Tendai Moyo',
    capacity: 38,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'schools', schoolId, 'classes', clsL6S), {
    schoolId,
    name: 'Lower 6 Sciences',
    level: 'Lower 6',
    stream: 'STEM',
    teacherName: 'Mr. Tatenda Chikwanda',
    capacity: 28,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // 3 subjects
  const subPhy = 'sub_phy_4023';
  const subMath = 'sub_math_4004';
  const subChem = 'sub_chem_4024';
  batch.set(doc(db, 'schools', schoolId, 'subjects', subPhy), {
    schoolId,
    code: '4023',
    name: 'Physics',
    department: 'Sciences',
    level: 'Form 4',
    teacherName: 'Mrs. Tendai Moyo',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'schools', schoolId, 'subjects', subMath), {
    schoolId,
    code: '4004',
    name: 'Mathematics',
    department: 'Mathematics',
    level: 'Form 4',
    teacherName: 'Mr. Tatenda Chikwanda',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'schools', schoolId, 'subjects', subChem), {
    schoolId,
    code: '4024',
    name: 'Chemistry',
    department: 'Sciences',
    level: 'Form 4',
    teacherName: 'Dr. Rumbidzai Ncube',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // 4 students
  const sampleStudents = [
    { id: 'stu_01', admissionNo: 'ZHC-26-014', fullName: 'Anesu Mupfumi', classId: cls4A, className: 'Form 4A', gender: 'Female', attendanceRate: 97 },
    { id: 'stu_02', admissionNo: 'ZHC-26-019', fullName: 'Tadiwanashe Sibanda', classId: cls4A, className: 'Form 4A', gender: 'Male', attendanceRate: 93 },
    { id: 'stu_03', admissionNo: 'ZHC-26-022', fullName: 'Kudzai Ndlovu', classId: cls4A, className: 'Form 4A', gender: 'Female', attendanceRate: 89 },
    { id: 'stu_04', admissionNo: 'ZHC-26-031', fullName: 'Munyaradzi Garwe', classId: cls4A, className: 'Form 4A', gender: 'Male', attendanceRate: 95 },
  ];

  for (const s of sampleStudents) {
    batch.set(doc(db, 'schools', schoolId, 'students', s.id), {
      schoolId,
      admissionNo: s.admissionNo,
      fullName: s.fullName,
      classId: s.classId,
      className: s.className,
      gender: s.gender,
      status: 'active',
      attendanceRate: s.attendanceRate,
      studentUid: ownerUid,
      parentUid: ownerUid,
      createdBy: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // Initial mark records
  const sampleMarks = [
    { id: 'mrk_01', stu: sampleStudents[0], subId: subPhy, subName: 'Physics', cw: 82, ex: 78, tot: 79, grade: 'A', status: 'published', comment: 'Strong analytical grasp of Ohm’s Law and circuit calculations.' },
    { id: 'mrk_02', stu: sampleStudents[0], subId: subMath, subName: 'Mathematics', cw: 76, ex: 74, tot: 75, grade: 'A', status: 'published', comment: 'Consistent algebraic precision across term coursework and examination.' },
    { id: 'mrk_03', stu: sampleStudents[1], subId: subPhy, subName: 'Physics', cw: 68, ex: 64, tot: 65, grade: 'B', status: 'submitted', comment: 'Solid practical work; review series vs parallel resistance derivations.' },
    { id: 'mrk_04', stu: sampleStudents[2], subId: subPhy, subName: 'Physics', cw: 54, ex: 48, tot: 50, grade: 'D', status: 'draft', comment: 'Needs structured practice on electrical power and graph plotting.' },
  ];

  for (const m of sampleMarks) {
    batch.set(doc(db, 'schools', schoolId, 'marks', m.id), {
      schoolId,
      studentId: m.stu.id,
      studentName: m.stu.fullName,
      studentUid: ownerUid,
      parentUid: ownerUid,
      classId: m.stu.classId,
      subjectId: m.subId,
      subjectName: m.subName,
      term: 'Term 2',
      academicYear: '2026',
      coursework: m.cw,
      exam: m.ex,
      total: m.tot,
      grade: m.grade,
      ruleVersion: DEFAULT_GRADING_RULE_VERSION,
      status: m.status,
      absent: false,
      teacherComment: m.comment,
      updatedBy: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // Sample lesson plan
  batch.set(doc(db, 'schools', schoolId, 'lessonPlans', 'lp_01'), {
    schoolId,
    authorUid: ownerUid,
    authorName: ownerName,
    subjectName: 'Physics',
    level: 'Form 4',
    topic: 'Direct Current Circuits & Ohm’s Law',
    objectives: '1. State Ohm’s Law and define electrical resistance.\n2. Calculate equivalent resistance in series and parallel branches.\n3. Verify V = IR using the virtual circuit lab.',
    activities: 'Starter (10m): Diagnostic circuit diagram check.\nCore (25m): Guided simulation comparing series vs parallel current split.\nPlenary (10m): 3-question exit check on potential dividers.',
    materials: 'GradFlow Circuit Simulator, Form 4 ZIMSEC Syllabus Notes (140 KB)',
    durationMinutes: 45,
    schemeWeek: 4,
    status: 'published',
    syncVersion: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Sample questions & quiz
  const q1 = 'q_phy_01';
  const q2 = 'q_phy_02';
  batch.set(doc(db, 'schools', schoolId, 'questions', q1), {
    schoolId,
    authorUid: ownerUid,
    subjectName: 'Physics',
    topic: 'DC Circuits',
    level: 'Form 4',
    difficulty: 'Standard',
    type: 'mcq',
    prompt: 'A 12 V battery is connected across a 4 Ω resistor. What steady current flows through the resistor?',
    options: ['0.33 A', '3.0 A', '8.0 A', '48 A'],
    correctIndex: 1,
    explanation: 'By Ohm’s Law, I = V / R = 12 V / 4 Ω = 3.0 A.',
    approved: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'schools', schoolId, 'questions', q2), {
    schoolId,
    authorUid: ownerUid,
    subjectName: 'Physics',
    topic: 'DC Circuits',
    level: 'Form 4',
    difficulty: 'Foundation',
    type: 'true_false',
    prompt: 'In a series circuit, the current has the same value at every point around the single loop.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation: 'Charge flows through a single continuous path in series, so current is identical throughout.',
    approved: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'schools', schoolId, 'quizzes', 'qz_01'), {
    schoolId,
    authorUid: ownerUid,
    title: 'Form 4 DC Circuits Checkpoint',
    subjectName: 'Physics',
    classId: cls4A,
    dueDate: '2026-06-25',
    maxAttempts: 3,
    questionIds: [q1, q2],
    published: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Sample STEM Resource & Discussion
  batch.set(doc(db, 'schools', schoolId, 'resources', 'res_01'), {
    schoolId,
    authorUid: ownerUid,
    authorName: ownerName,
    subjectName: 'Physics',
    level: 'Form 4',
    topic: 'Current Electricity',
    type: 'notes',
    title: 'Low-Bandwidth Study Packet: Ohm’s Law & Kirchoff Rules',
    summary: 'Compressed text-first revision sheet with worked ZIMSEC past-paper numerical examples.',
    contentBody: 'Key Formulae:\nV = I × R\nP = V × I = I²R\nSeries: R_total = R1 + R2\nParallel: 1/R_total = 1/R1 + 1/R2\n\nWorked Example:\nTwo 6 Ω resistors connected in parallel have an effective resistance of 3 Ω. Connected to a 9 V supply, total current is 3.0 A.',
    sizeKb: 42,
    published: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'schools', schoolId, 'discussions', 'disc_01'), {
    schoolId,
    authorUid: ownerUid,
    authorName: ownerName,
    authorRole: 'teacher',
    subjectName: 'Physics',
    title: 'Why does total resistance drop when adding parallel branches?',
    body: 'After testing two bulbs in parallel in the Circuit Simulator, explain why total current drawn from the battery increases.',
    replies: [
      {
        id: 'rep_01',
        authorUid: ownerUid,
        authorName: 'Anesu Mupfumi',
        authorRole: 'student',
        body: 'Each parallel branch creates another path for current across the same supply voltage, so total current rises and effective resistance decreases.',
        createdAtIso: '2026-06-12T09:30:00.000Z',
      },
    ],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
  await appendAuditLog(schoolId, {
    actorUid: ownerUid,
    actorName: ownerName,
    action: 'SEED_WORKSPACE',
    targetType: 'school',
    targetId: schoolId,
    summary: 'Provisioned sample academic workspace for Zambezi Heritage College.',
  });

  return school;
}
