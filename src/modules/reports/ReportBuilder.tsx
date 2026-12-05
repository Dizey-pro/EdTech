import React, { useMemo, useState } from 'react';
import { CheckCheck, Download, Lock, Sparkles } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import { draftReportComment } from '../../services/aiService';
import { appendAuditLog } from '../../services/schoolService';
import { upsertMarkRecord } from '../../services/studentService';
import type { MarkRecord, MarkStatus, StudentRecord } from '../../types/gradflow';
import { calculateSubjectGrade } from './GradeCalculator';

export const ReportBuilder: React.FC = () => {
  const { user, profile } = useAuth();
  const { activeSchool, activeRole, classes, subjects, students, marks, reloadSchoolData, pushNotification } =
    useSchool();

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [coursework, setCoursework] = useState(0);
  const [exam, setExam] = useState(0);
  const [absent, setAbsent] = useState(false);
  const [status, setStatus] = useState<MarkStatus>('draft');
  const [teacherComment, setTeacherComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [publishingBulk, setPublishingBulk] = useState(false);
  const [aiDrafting, setAiDrafting] = useState(false);

  const effectiveClassId = selectedClassId || classes[0]?.id || '';
  const effectiveSubjectId = selectedSubjectId || subjects[0]?.id || '';
  const activeSubject = subjects.find((s) => s.id === effectiveSubjectId);

  const classStudents = useMemo(
    () => students.filter((s) => !effectiveClassId || s.classId === effectiveClassId),
    [students, effectiveClassId]
  );

  const markMap = useMemo(() => {
    const map = new Map<string, MarkRecord>();
    for (const m of marks) {
      if (m.subjectId === effectiveSubjectId && m.term === activeSchool?.currentTerm) {
        map.set(m.studentId, m);
      }
    }
    return map;
  }, [marks, effectiveSubjectId, activeSchool?.currentTerm]);

  const isAdmin = activeRole === 'admin';

  const openMarkModal = (stu: StudentRecord) => {
    const existing = markMap.get(stu.id);
    setEditingStudent(stu);
    setCoursework(existing?.coursework ?? 0);
    setExam(existing?.exam ?? 0);
    setAbsent(existing?.absent ?? false);
    setStatus(existing?.status ?? 'draft');
    setTeacherComment(existing?.teacherComment ?? '');
  };

  const previewCalc = calculateSubjectGrade({
    coursework,
    exam,
    absent,
    ruleVersion: activeSchool?.gradingRuleVersion,
  });

  const handleDraftWithAi = async () => {
    if (!activeSchool || !activeSubject) return;
    setAiDrafting(true);
    try {
      const suggestion = await draftReportComment({
        subjectName: activeSubject.name,
        term: activeSchool.currentTerm,
        coursework,
        exam,
        total: previewCalc.total,
        grade: previewCalc.grade,
        absent,
      });
      setTeacherComment(suggestion);
      pushNotification({
        title: 'Comment Draft Ready',
        message: 'Review and edit the suggested remark before saving.',
        variant: 'info',
      });
    } catch (err) {
      pushNotification({
        title: 'AI Draft Unavailable',
        message: err instanceof Error ? err.message : 'Could not draft comment.',
        variant: 'error',
      });
    } finally {
      setAiDrafting(false);
    }
  };

  const handleSaveMark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user || !editingStudent || !activeSubject) return;

    const existing = markMap.get(editingStudent.id);
    if (existing?.status === 'published' && !isAdmin) {
      pushNotification({
        title: 'Published Record Locked',
        message: 'Only a School Administrator can modify published results.',
        variant: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      const nextStatus: MarkStatus = isAdmin ? status : status === 'published' ? 'submitted' : status;
      const saved = await upsertMarkRecord({
        schoolId: activeSchool.id,
        actorUid: user.uid,
        markId: existing?.id,
        studentId: editingStudent.id,
        studentName: editingStudent.fullName,
        studentUid: editingStudent.studentUid,
        parentUid: editingStudent.parentUid,
        classId: editingStudent.classId,
        subjectId: activeSubject.id,
        subjectName: activeSubject.name,
        term: activeSchool.currentTerm,
        academicYear: activeSchool.academicYear,
        coursework,
        exam,
        absent,
        status: nextStatus,
        ruleVersion: activeSchool.gradingRuleVersion,
        teacherComment,
      });

      await appendAuditLog(activeSchool.id, {
        actorUid: user.uid,
        actorName: profile?.displayName || user.displayName || 'Educator',
        action: existing ? 'UPDATE_MARK' : 'CREATE_MARK',
        targetType: 'mark',
        targetId: saved.id,
        summary: `${editingStudent.fullName} · ${activeSubject.name}: ${saved.total}% (${saved.grade}) [${nextStatus}]`,
      });

      await reloadSchoolData();
      setEditingStudent(null);
      pushNotification({
        title: 'Mark Saved',
        message: `${editingStudent.fullName} updated (${saved.total}% · Grade ${saved.grade}).`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save mark.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const subjectStats = useMemo(() => {
    const records = classStudents
      .map((s) => markMap.get(s.id))
      .filter((m): m is MarkRecord => Boolean(m));
    const present = records.filter((m) => !m.absent);
    const mean =
      present.length > 0
        ? Math.round(present.reduce((acc, m) => acc + m.total, 0) / present.length)
        : 0;
    const passCount = present.filter((m) => m.total >= 50).length;
    const passRate = present.length > 0 ? Math.round((passCount / present.length) * 100) : 0;
    const publishedCount = records.filter((m) => m.status === 'published').length;
    const publishable = records.filter((m) => m.status !== 'published');
    return { recorded: records.length, mean, passRate, publishedCount, publishable };
  }, [classStudents, markMap]);

  const handleBulkPublish = async () => {
    if (!activeSchool || !user || !isAdmin || !activeSubject) return;
    if (subjectStats.publishable.length === 0) return;

    setPublishingBulk(true);
    try {
      for (const m of subjectStats.publishable) {
        await upsertMarkRecord({
          schoolId: activeSchool.id,
          actorUid: user.uid,
          markId: m.id,
          studentId: m.studentId,
          studentName: m.studentName,
          studentUid: m.studentUid,
          parentUid: m.parentUid,
          classId: m.classId,
          subjectId: m.subjectId,
          subjectName: m.subjectName,
          term: m.term,
          academicYear: m.academicYear,
          coursework: m.coursework,
          exam: m.exam,
          absent: m.absent,
          status: 'published',
          ruleVersion: m.ruleVersion,
          teacherComment: m.teacherComment,
        });
      }

      await appendAuditLog(activeSchool.id, {
        actorUid: user.uid,
        actorName: profile?.displayName || user.displayName || 'Admin',
        action: 'BULK_PUBLISH_MARKS',
        targetType: 'subject',
        targetId: activeSubject.id,
        summary: `Published ${subjectStats.publishable.length} marks for ${activeSubject.name} (${activeSchool.currentTerm}).`,
      });

      await reloadSchoolData();
      pushNotification({
        title: 'Marks Published',
        message: `${subjectStats.publishable.length} ${activeSubject.name} records are now published and locked.`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Bulk Publish Failed',
        message: err instanceof Error ? err.message : 'Unable to publish marks.',
        variant: 'error',
      });
    } finally {
      setPublishingBulk(false);
    }
  };

  const handleExportCsv = () => {
    if (!activeSchool || !activeSubject) return;
    const headers = ['AdmissionNo', 'StudentName', 'Subject', 'Term', 'Coursework', 'Exam', 'Total', 'Grade', 'Status'];
    const rows = classStudents.map((stu) => {
      const m = markMap.get(stu.id);
      return [
        stu.admissionNo,
        `"${stu.fullName.replace(/"/g, '""')}"`,
        `"${activeSubject.name}"`,
        activeSchool.currentTerm,
        m ? (m.absent ? 'ABS' : m.coursework) : '',
        m ? (m.absent ? 'ABS' : m.exam) : '',
        m ? (m.absent ? 'ABS' : m.total) : '',
        m ? (m.absent ? 'ABS' : m.grade) : '',
        m?.status || 'unrecorded',
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeSchool.code}_${activeSubject.code}_Markbook.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!activeSchool) return null;

  const existingEditingMark = editingStudent ? markMap.get(editingStudent.id) : undefined;
  const lockedForTeacher = existingEditingMark?.status === 'published' && !isAdmin;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Class / Form"
            value={effectiveClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            options={
              classes.length > 0
                ? classes.map((c) => ({ label: c.name, value: c.id }))
                : [{ label: 'No classes configured', value: '' }]
            }
          />
          <Select
            label="Subject"
            value={effectiveSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            options={
              subjects.length > 0
                ? subjects.map((s) => ({ label: `${s.code} · ${s.name}`, value: s.id }))
                : [{ label: 'No subjects configured', value: '' }]
            }
          />
          <div className="flex flex-col justify-end">
            <div className="rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2 text-xs text-[#525252]">
              <p className="font-medium text-[#111111]">
                {activeSchool.currentTerm} · {activeSchool.academicYear}
              </p>
              <p className="font-mono mt-0.5">Rule: {activeSchool.gradingRuleVersion} (30/70)</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] pt-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#525252]">
            <span>
              Recorded: <strong className="font-mono text-[#111111]">{subjectStats.recorded}/{classStudents.length}</strong>
            </span>
            <span>
              Mean: <strong className="font-mono text-[#111111]">{subjectStats.mean}%</strong>
            </span>
            <span>
              Pass Rate: <strong className="font-mono text-[#111111]">{subjectStats.passRate}%</strong>
            </span>
            <span>
              Published: <strong className="font-mono text-[#111111]">{subjectStats.publishedCount}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={!activeSubject || classStudents.length === 0}
              onClick={handleExportCsv}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </Button>
            {isAdmin && (
              <Button
                size="sm"
                loading={publishingBulk}
                disabled={subjectStats.publishable.length === 0}
                onClick={handleBulkPublish}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Publish All ({subjectStats.publishable.length})</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E5E5E5] bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#F7F7F7]">
              <th className="px-4 py-3 text-xs font-medium text-[#737373]">Admission</th>
              <th className="px-4 py-3 text-xs font-medium text-[#737373]">Student</th>
              <th className="px-4 py-3 text-xs font-medium text-[#737373] text-right">Coursework</th>
              <th className="px-4 py-3 text-xs font-medium text-[#737373] text-right">Exam</th>
              <th className="px-4 py-3 text-xs font-medium text-[#737373] text-right">Total</th>
              <th className="px-4 py-3 text-xs font-medium text-[#737373]">Grade</th>
              <th className="px-4 py-3 text-xs font-medium text-[#737373]">Status</th>
              <th className="px-4 py-3 text-xs font-medium text-[#737373] text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5]">
            {classStudents.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-[#737373]">
                  No students enrolled in this class yet. Add students in the Students tab first.
                </td>
              </tr>
            ) : (
              classStudents.map((stu) => {
                const m = markMap.get(stu.id);
                return (
                  <tr key={stu.id} className="hover:bg-[#F7F7F7]/60">
                    <td className="px-4 py-3 font-mono text-xs text-[#525252]">{stu.admissionNo}</td>
                    <td className="px-4 py-3 text-sm font-medium text-[#111111]">{stu.fullName}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">
                      {m ? (m.absent ? 'ABS' : `${m.coursework}%`) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">
                      {m ? (m.absent ? 'ABS' : `${m.exam}%`) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-semibold tabular-nums">
                      {m ? (m.absent ? 'ABS' : `${m.total}%`) : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-sm font-bold text-[#111111]">
                      {m ? (m.absent ? 'ABS' : m.grade) : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525252] capitalize">
                      <span className="inline-flex items-center gap-1">
                        {m?.status === 'published' && <Lock className="h-3 w-3 text-[#111111]" />}
                        {m?.status ?? 'unrecorded'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!activeSubject}
                        onClick={() => openMarkModal(stu)}
                      >
                        {m ? (m.status === 'published' && !isAdmin ? 'View' : 'Edit') : 'Enter Mark'}
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(editingStudent)}
        onClose={() => setEditingStudent(null)}
        title={editingStudent ? `${editingStudent.fullName} · ${activeSubject?.name || ''}` : 'Mark Entry'}
        subtitle={`${activeSchool.currentTerm} ${activeSchool.academicYear} · Weighted 30% Coursework + 70% Exam`}
      >
        {editingStudent && (
          <form onSubmit={handleSaveMark} className="space-y-4">
            {lockedForTeacher && (
              <div className="flex items-center gap-2 rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] p-3 text-xs text-[#525252]">
                <Lock className="h-4 w-4 text-[#111111] shrink-0" />
                <span>This mark has been published by administration and is locked against teacher edits.</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Coursework (0–100)"
                type="number"
                min={0}
                max={100}
                disabled={absent || lockedForTeacher}
                value={coursework}
                onChange={(e) => setCoursework(Number(e.target.value))}
              />
              <Input
                label="Examination (0–100)"
                type="number"
                min={0}
                max={100}
                disabled={absent || lockedForTeacher}
                value={exam}
                onChange={(e) => setExam(Number(e.target.value))}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3">
              <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                <input
                  type="checkbox"
                  checked={absent}
                  disabled={lockedForTeacher}
                  onChange={(e) => setAbsent(e.target.checked)}
                />
                <span>Mark student as Absent (ABS)</span>
              </label>
              <div className="text-right font-mono text-sm">
                <span className="text-[#737373] mr-2">Computed:</span>
                <span className="font-bold text-[#111111]">
                  {absent ? 'ABS' : `${previewCalc.total}% · Grade ${previewCalc.grade}`}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#262626]">
                  Teacher Report Comment (Teacher-Reviewed)
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  loading={aiDrafting}
                  disabled={lockedForTeacher}
                  onClick={handleDraftWithAi}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Draft with AI</span>
                </Button>
              </div>
              <textarea
                rows={3}
                disabled={lockedForTeacher}
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                placeholder="Enter or review constructive academic remark..."
                className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <Select
              label="Workflow Status"
              disabled={lockedForTeacher}
              value={status}
              onChange={(e) => setStatus(e.target.value as MarkStatus)}
              options={
                isAdmin
                  ? [
                      { label: 'Draft', value: 'draft' },
                      { label: 'Submitted for Approval', value: 'submitted' },
                      { label: 'Approved', value: 'approved' },
                      { label: 'Published (Locks Teacher Edits)', value: 'published' },
                    ]
                  : [
                      { label: 'Draft', value: 'draft' },
                      { label: 'Submit for Admin Approval', value: 'submitted' },
                    ]
              }
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditingStudent(null)}>
                Cancel
              </Button>
              {!lockedForTeacher && (
                <Button type="submit" loading={saving}>
                  Save Mark Record
                </Button>
              )}
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
