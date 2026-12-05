/**
 * Dirty Dozen Security Rule Verification Harness for GradFlow Education Cloud.
 * Documents adversarial payloads verified against firestore.rules invariants.
 */

export interface AdversarialTestCase {
  id: string;
  title: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcingPillar: string;
}

export const DIRTY_DOZEN_CASES: AdversarialTestCase[] = [
  {
    id: 'DD-01',
    title: 'Unauthenticated Read Scrape on Student Roster',
    targetPath: '/schools/school_zw_01/students',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 8: Secure List Queries + Master Gate',
  },
  {
    id: 'DD-02',
    title: 'Unverified Email Admin Spoof',
    targetPath: '/schools/school_zw_01',
    operation: 'update',
    payload: { name: 'Hijacked School' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Email Verification Gate (email_verified == true)',
  },
  {
    id: 'DD-03',
    title: 'Self-Assigned Admin Role Escalation',
    targetPath: '/schools/school_zw_01/members/teacher_uid',
    operation: 'update',
    payload: { role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 4: Tiered Identity Logic',
  },
  {
    id: 'DD-04',
    title: 'Shadow Ghost Field Injection on Student',
    targetPath: '/schools/school_zw_01/students/stu_99',
    operation: 'create',
    payload: { schoolId: 'school_zw_01', fullName: 'Test', isVerifiedBypass: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 2: Strict hasOnly() Validation Blueprint',
  },
  {
    id: 'DD-05',
    title: 'Cross-Tenant School Marks List',
    targetPath: '/schools/school_other/marks',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 1: Master Gate + School Isolation',
  },
  {
    id: 'DD-06',
    title: 'Unauthorized PII Read on User Private Info',
    targetPath: '/users/other_user_uid/private/info',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 6: PII Isolation',
  },
  {
    id: 'DD-07',
    title: 'Path Variable ID Poisoning',
    targetPath: '/schools/school_zw_01/lessonPlans/invalid$id!overflow',
    operation: 'create',
    payload: { topic: 'Algebra' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 3: Path Variable Hardening (isValidId)',
  },
  {
    id: 'DD-08',
    title: 'Published Mark Tampering by Teacher',
    targetPath: '/schools/school_zw_01/marks/mark_01',
    operation: 'update',
    payload: { exam: 100, total: 100 },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Phase 4 Rule 6: Terminal State Locking',
  },
  {
    id: 'DD-09',
    title: 'Quiz Attempt Student Impersonation',
    targetPath: '/schools/school_zw_01/attempts/att_01',
    operation: 'create',
    payload: { studentUid: 'victim_student_uid', score: 10 },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 2: Identity Integrity (studentUid == request.auth.uid)',
  },
  {
    id: 'DD-10',
    title: 'Immutable Quiz Attempt Score Revision',
    targetPath: '/schools/school_zw_01/attempts/att_01',
    operation: 'update',
    payload: { score: 100, percentage: 100 },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Terminal State Locking (Attempts Immutable)',
  },
  {
    id: 'DD-11',
    title: 'Backdated Client Timestamp Forgery',
    targetPath: '/schools/school_zw_01/lessonPlans/plan_01',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Temporal Integrity (createdAt == request.time)',
  },
  {
    id: 'DD-12',
    title: 'Audit Log Deletion Attempt',
    targetPath: '/schools/school_zw_01/auditLogs/log_01',
    operation: 'delete',
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Immutable Audit Trail (allow update, delete: if false)',
  },
];
