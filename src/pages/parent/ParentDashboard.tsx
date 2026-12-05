import React, { useMemo } from 'react';
import { Button } from '../../components/common/Button';
import { useSchool } from '../../hooks/useSchool';

export const ParentDashboard: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { activeSchool, students, marks } = useSchool();
  const child = students[0] || null;

  const publishedMarks = useMemo(() => {
    if (!child) return [];
    return marks.filter((m) => m.studentId === child.id && m.status === 'published');
  }, [marks, child]);

  if (!activeSchool) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
        <p className="text-xs text-[#737373]">Linked Learner Overview</p>
        {child ? (
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111111]">{child.fullName}</h2>
              <p className="mt-0.5 text-xs text-[#525252]">
                {child.className} · Admission {child.admissionNo} · Attendance: <span className="font-mono">{child.attendanceRate}%</span>
              </p>
            </div>
            <Button size="sm" onClick={() => onNavigate('/app/reports')}>
              View & Download Published Report
            </Button>
          </div>
        ) : (
          <p className="mt-2 text-sm text-[#737373]">No linked learner records available yet.</p>
        )}
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
        <h3 className="text-sm font-semibold text-[#111111]">
          Published Results ({activeSchool.currentTerm} {activeSchool.academicYear})
        </h3>
        <div className="mt-4 divide-y divide-[#E5E5E5]">
          {publishedMarks.length === 0 ? (
            <p className="py-6 text-xs text-[#737373]">
              Results will appear here once published by the school administrator.
            </p>
          ) : (
            publishedMarks.map((m) => (
              <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#111111]">{m.subjectName}</p>
                  {m.teacherComment && <p className="mt-0.5 text-xs text-[#525252]">{m.teacherComment}</p>}
                </div>
                <div className="font-mono text-sm font-semibold text-[#111111] tabular-nums">
                  {m.absent ? 'ABS' : `${m.total}% · Grade ${m.grade}`}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
