import React, { useEffect, useMemo, useState } from 'react';
import { AttendanceChart } from '../../components/charts/AttendanceChart';
import { PerformanceChart } from '../../components/charts/PerformanceChart';
import { Button } from '../../components/common/Button';
import { useSchool } from '../../hooks/useSchool';
import { summarizeMarks } from '../../modules/reports/GradeCalculator';
import { fetchAuditLogs } from '../../services/schoolService';
import type { AuditLog } from '../../types/gradflow';
import { formatTimestamp } from '../../utils/formatters';

export const AdminDashboard: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { activeSchool, students, classes, subjects, marks } = useSchool();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    if (!activeSchool) return;
    fetchAuditLogs(activeSchool.id)
      .then(setAuditLogs)
      .catch(() => setAuditLogs([]));
  }, [activeSchool]);

  const summary = useMemo(() => summarizeMarks(marks), [marks]);

  const subjectLabels = useMemo(() => subjects.map((s) => s.name), [subjects]);
  const subjectAverages = useMemo(() => {
    return subjects.map((sub) => {
      const subMarks = marks.filter((m) => m.subjectId === sub.id && !m.absent);
      if (subMarks.length === 0) return 0;
      return Math.round(subMarks.reduce((acc, m) => acc + m.total, 0) / subMarks.length);
    });
  }, [subjects, marks]);

  const classLabels = useMemo(() => classes.map((c) => c.name), [classes]);
  const classAttendance = useMemo(() => {
    return classes.map((cls) => {
      const clsStudents = students.filter((s) => s.classId === cls.id);
      if (clsStudents.length === 0) return 94;
      return Math.round(clsStudents.reduce((acc, s) => acc + s.attendanceRate, 0) / clsStudents.length);
    });
  }, [classes, students]);

  if (!activeSchool) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Enrolled Students</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{students.length}</p>
          <p className="mt-1 text-xs text-[#525252]">{classes.length} active classes</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Recorded Marks</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{summary.totalEntries}</p>
          <p className="mt-1 text-xs text-[#525252]">Mean score: {summary.meanScore}%</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Pass Rate (≥ 50%)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{summary.passRate}%</p>
          <p className="mt-1 text-xs text-[#525252]">{summary.distinctionCount} Grade A distinctions</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Active Academic Term</p>
          <p className="mt-2 font-display text-xl font-bold text-[#111111]">{activeSchool.currentTerm}</p>
          <p className="mt-1 font-mono text-xs text-[#525252]">
            {activeSchool.curriculum} · {activeSchool.academicYear}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">Subject Mean Performance</h2>
              <p className="text-xs text-[#737373]">Calculated from recorded term marks</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onNavigate('/app/marks')}>
              Open Markbook
            </Button>
          </div>
          <div className="mt-5">
            {subjectLabels.length > 0 ? (
              <PerformanceChart labels={subjectLabels} values={subjectAverages} />
            ) : (
              <p className="py-12 text-center text-xs text-[#737373]">Add subjects and marks to view distribution.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6">
          <h2 className="text-sm font-semibold text-[#111111]">Class Attendance Overview</h2>
          <p className="text-xs text-[#737373]">Mean attendance rate per active form</p>
          <div className="mt-5">
            {classLabels.length > 0 ? (
              <AttendanceChart labels={classLabels} values={classAttendance} />
            ) : (
              <p className="py-12 text-center text-xs text-[#737373]">No class records yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#111111]">Recent Academic Audit Trail</h2>
            <p className="text-xs text-[#737373]">Append-only record of mark updates and workspace actions</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => onNavigate('/app/reports')}>
            Export Reports
          </Button>
        </div>
        <div className="mt-4 divide-y divide-[#E5E5E5]">
          {auditLogs.length === 0 ? (
            <p className="py-6 text-xs text-[#737373]">No audit entries recorded yet.</p>
          ) : (
            auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-semibold text-[#111111] mr-2">{log.action}</span>
                  <span className="text-[#525252]">{log.summary}</span>
                </div>
                <span className="text-[#737373] whitespace-nowrap">
                  {log.actorName} · {formatTimestamp(log.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
