# Security Specification — GradFlow Education Cloud

## 1. Data Invariants
1. Every school-scoped record (`/schools/{schoolId}/...`) belongs to an existing parent `/schools/{schoolId}` document and carries a matching `schoolId` field.
2. Users cannot self-assign privileged roles (`admin`, `teacher`) or escalate their own privileges on `/users/{userId}` or `/schools/{schoolId}/members/{memberId}`. Only the verified School Owner (`schools/{schoolId}.ownerId == request.auth.uid`) or an existing School Admin may assign `'admin'` or `'teacher'` roles.
3. PII (`email`, `phone`, `guardianPhone`, `guardianEmail`) is strictly isolated in `/users/{userId}/private/info` and `/schools/{schoolId}/students/{studentId}/private/contact`, readable only by the owner/admin.
4. Once a mark record reaches terminal `status == 'published'`, teachers cannot alter scores or comments directly; only a School Admin may amend published records.
5. Student quiz attempts (`/schools/{schoolId}/attempts/{attemptId}`) are immutable once created and bound to `studentUid == request.auth.uid`.
6. Audit logs (`/schools/{schoolId}/auditLogs/{logId}`) are append-only (`update` and `delete` permanently denied).
7. All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), every string has explicit `.size()` bounds, and timestamps (`createdAt`, `updatedAt`, `submittedAt`) are validated against `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read Scrape**: Anonymous `get`/`list` on `/schools/demo-school/students` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: User with `email: "chiccomapika@gmail.com"` and `email_verified: false` writing to `/schools/demo-school` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Role Escalation**: Teacher writing `role: "admin"` to `/schools/demo-school/members/{theirUid}` -> `PERMISSION_DENIED`.
4. **Shadow Ghost Field Injection**: Creating a `/schools/demo-school/students/s1` payload with an unexpected `isExempt: true` shadow field -> `PERMISSION_DENIED`.
5. **Cross-Tenant School Hopping**: Member of `school-a` listing `/schools/school-b/marks` -> `PERMISSION_DENIED`.
6. **PII Leak Attempt**: Signed-in non-owner reading `/users/victim-uid/private/info` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/schools/demo-school/lessonPlans/../../evil$id` with 1KB+ ID string -> `PERMISSION_DENIED`.
8. **Published Mark Tampering**: Teacher updating `exam: 99` on a mark where `existing().status == 'published'` -> `PERMISSION_DENIED`.
9. **Quiz Attempt Impersonation**: Student A creating an attempt in `/schools/demo-school/attempts/a1` with `studentUid: "student-b"` -> `PERMISSION_DENIED`.
10. **Quiz Attempt Score Revision**: Student updating `score: 100` on an existing `/schools/demo-school/attempts/a1` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating a lesson plan with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
12. **Audit Log Erasure**: Any user attempting `delete` or `update` on `/schools/demo-school/auditLogs/log1` -> `PERMISSION_DENIED`.
