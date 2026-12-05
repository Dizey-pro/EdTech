import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Select } from '../../components/common/Input';
import { useSchool } from '../../hooks/useSchool';
import { generateStudentReportPdf } from './pdfService';

export const ReportPreview: React.FC<{ forcePublishedOnly?: boolean }> = ({ forcePublishedOnly = false }) => {
  const { activeSchool, activeRole, students, marks } = useSchool();
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  const effectiveStudentId = selectedStudentId || students[0]?.id || '';
  const student = students.find((s) => s.id === effectiveStudentId);

  const studentMarks = useMemo(() => {
    return marks.filter((m) => {
      if (m.studentId !== effectiveStudentId) return false;
      if (forcePublishedOnly || activeRole === 'student' || activeRole === 'parent') {
        return m.status === 'published';
      }
      return true;
    });
  }, [marks, effectiveStudentId, forcePublishedOnly, activeRole]);

  const termAverage = useMemo(() => {
    const present = studentMarks.filter((m) => !m.absent);
    if (present.length === 0) return 0;
    const sum = present.reduce((acc, item) => acc + item.total, 0);
    return Math.round((sum / present.length) * 10) / 10;
  }, [studentMarks]);

  if (!activeSchool) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5 no-print">
        <div className="w-full sm:max-w-xs">
          <Select
            label="Select Student Transcript"
            value={effectiveStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            options={
              students.length > 0
                ? students.map((s) => ({ label: `${s.fullName} (${s.className})`, value: s.id }))
                : [{ label: 'No students enrolled', value: '' }]
            }
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={!student || studentMarks.length === 0}
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            <span>Print View</span>
          </Button>
          <Button
            disabled={!student || studentMarks.length === 0}
            onClick={() =>
              student &&
              generateStudentReportPdf({
                school: activeSchool,
                student,
                marks: studentMarks,
              })
            }
          >
            <Download className="h-4 w-4" />
            <span>Export PDF Report</span>
          </Button>
        </div>
      </div>

      {student ? (
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-10">
          <div className="border-b border-[#111111] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111111]">{activeSchool.name}</h2>
              <p className="mt-0.5 text-xs text-[#737373]">
                {activeSchool.curriculum} Official Academic Report · {activeSchool.currentTerm} {activeSchool.academicYear}
              </p>
            </div>
            <div className="text-left sm:text-right font-mono text-xs text-[#525252]">
              <p>Code: {activeSchool.code}</p>
              <p>Rule: {activeSchool.gradingRuleVersion}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs">
            <div>
              <p className="text-[#737373]">Student Name</p>
              <p className="mt-0.5 font-semibold text-[#111111]">{student.fullName}</p>
            </div>
            <div>
              <p className="text-[#737373]">Admission No</p>
              <p className="mt-0.5 font-mono font-semibold text-[#111111]">{student.admissionNo}</p>
            </div>
            <div>
              <p className="text-[#737373]">Class / Form</p>
              <p className="mt-0.5 font-semibold text-[#111111]">{student.className}</p>
            </div>
            <div>
              <p className="text-[#737373]">Attendance</p>
              <p className="mt-0.5 font-mono font-semibold text-[#111111]">{student.attendanceRate}%</p>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-[#E5E5E5] bg-[#F7F7F7]">
                  <th className="px-3 py-2.5 text-xs font-medium text-[#737373]">Subject</th>
                  <th className="px-3 py-2.5 text-xs font-medium text-[#737373] text-right">Coursework</th>
                  <th className="px-3 py-2.5 text-xs font-medium text-[#737373] text-right">Exam</th>
                  <th className="px-3 py-2.5 text-xs font-medium text-[#737373] text-right">Total</th>
                  <th className="px-3 py-2.5 text-xs font-medium text-[#737373]">Grade</th>
                  <th className="px-3 py-2.5 text-xs font-medium text-[#737373]">Teacher Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {studentMarks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-sm text-[#737373]">
                      {activeRole === 'student' || activeRole === 'parent'
                        ? 'No published term results are available for this student yet.'
                        : 'No marks entered for this student yet.'}
                    </td>
                  </tr>
                ) : (
                  studentMarks.map((m) => (
                    <tr key={m.id}>
                      <td className="px-3 py-3 text-sm font-medium text-[#111111]">{m.subjectName}</td>
                      <td className="px-3 py-3 text-right font-mono text-sm tabular-nums">
                        {m.absent ? 'ABS' : `${m.coursework}%`}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-sm tabular-nums">
                        {m.absent ? 'ABS' : `${m.exam}%`}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-sm font-semibold tabular-nums">
                        {m.absent ? 'ABS' : `${m.total}%`}
                      </td>
                      <td className="px-3 py-3 font-mono text-sm font-bold text-[#111111]">
                        {m.absent ? 'ABS' : m.grade}
                      </td>
                      <td className="px-3 py-3 text-xs text-[#525252] max-w-xs">
                        {m.teacherComment || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] px-5 py-4">
            <div className="text-xs text-[#525252]">
              Subjects Assessed: <span className="font-mono font-semibold text-[#111111]">{studentMarks.length}</span>
            </div>
            <div className="text-sm font-semibold text-[#111111]">
              Overall Term Average: <span className="font-mono tabular-nums">{termAverage}%</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#737373]">
          Add students to preview and export academic reports.
        </div>
      )}
    </div>
  );
};
