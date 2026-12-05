export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export type TermName = 'Term 1' | 'Term 2' | 'Term 3';
export type CurriculumType = 'ZIMSEC' | 'Cambridge' | 'IB' | 'Hybrid';
export type MarkStatus = 'draft' | 'submitted' | 'approved' | 'published';
export type StudentStatus = 'active' | 'suspended' | 'graduated' | 'transferred';
export type ResourceType = 'notes' | 'slides' | 'audio' | 'video' | 'simulation';
export type DifficultyLevel = 'Foundation' | 'Standard' | 'Extension';

export interface UserProfile {
  uid: string;
  displayName: string;
  activeSchoolId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface School {
  id: string;
  name: string;
  code: string;
  country: string;
  curriculum: CurriculumType;
  ownerId: string;
  currentTerm: TermName;
  academicYear: string;
  gradingRuleVersion: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SchoolMember {
  id: string;
  uid: string;
  schoolId: string;
  role: UserRole;
  displayName: string;
  department?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentRecord {
  id: string;
  schoolId: string;
  admissionNo: string;
  fullName: string;
  classId: string;
  className: string;
  gender: 'Female' | 'Male' | 'Other';
  status: StudentStatus;
  attendanceRate: number;
  studentUid?: string;
  parentUid?: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentPrivateContact {
  schoolId: string;
  guardianName: string;
  guardianPhone?: string;
  guardianEmail?: string;
  updatedAt?: unknown;
}

export interface Classroom {
  id: string;
  schoolId: string;
  name: string;
  level: string;
  stream: string;
  teacherName: string;
  capacity: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubjectRecord {
  id: string;
  schoolId: string;
  code: string;
  name: string;
  department: string;
  level: string;
  teacherName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MarkRecord {
  id: string;
  schoolId: string;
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
  total: number;
  grade: string;
  ruleVersion: string;
  status: MarkStatus;
  absent: boolean;
  teacherComment?: string;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLog {
  id: string;
  schoolId: string;
  actorUid: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

export interface LessonPlan {
  id: string;
  schoolId: string;
  authorUid: string;
  authorName: string;
  subjectName: string;
  level: string;
  topic: string;
  objectives: string;
  activities: string;
  materials?: string;
  durationMinutes: number;
  schemeWeek: number;
  status: 'draft' | 'published';
  syncVersion: number;
  syncState?: 'synced' | 'pending' | 'local-only' | 'conflict';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuestionItem {
  id: string;
  schoolId: string;
  authorUid: string;
  subjectName: string;
  topic: string;
  level: string;
  difficulty: DifficultyLevel;
  type: 'mcq' | 'true_false';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  approved: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Quiz {
  id: string;
  schoolId: string;
  authorUid: string;
  title: string;
  subjectName: string;
  classId: string;
  dueDate: string;
  maxAttempts: number;
  questionIds: string[];
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizAttempt {
  id: string;
  schoolId: string;
  quizId: string;
  studentUid: string;
  studentName: string;
  answers: number[];
  score: number;
  totalQuestions: number;
  percentage: number;
  submittedAt?: unknown;
}

export interface StemResource {
  id: string;
  schoolId: string;
  authorUid: string;
  authorName: string;
  subjectName: string;
  level: string;
  topic: string;
  type: ResourceType;
  title: string;
  summary: string;
  contentBody: string;
  sizeKb: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DiscussionReply {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: UserRole;
  body: string;
  createdAtIso: string;
}

export interface DiscussionThread {
  id: string;
  schoolId: string;
  authorUid: string;
  authorName: string;
  authorRole: UserRole;
  subjectName: string;
  title: string;
  body: string;
  replies: DiscussionReply[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DemoRequest {
  schoolName: string;
  contactName: string;
  email: string;
  phone?: string;
  studentCount?: string;
  message: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  variant: 'info' | 'success' | 'warning' | 'error';
  createdAt: number;
}
