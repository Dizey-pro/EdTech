import React, { useMemo } from 'react';
import { Atom, ClipboardCheck, FileText } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useSchool } from '../../hooks/useSchool';

export const StudentDashboard: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { activeSchool, marks } = useSchool();
  const publishedMarks = useMemo(() => marks.filter((m) => m.status === 'published'), [marks]);

  const avg = useMemo(() => {
    const present = publishedMarks.filter((m) => !m.absent);
    if (present.length === 0) return 0;
    return Math.round((present.reduce((acc, m) => acc + m.total, 0) / present.length) * 10) / 10;
  }, [publishedMarks]);

  if (!activeSchool) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Published Subject Results</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{publishedMarks.length}</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Published Mean Score</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{avg}%</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Active Term</p>
          <p className="mt-2 font-display text-xl font-bold text-[#111111]">
            {activeSchool.currentTerm} · {activeSchool.academicYear}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
          <FileText className="h-5 w-5 text-[#111111]" />
          <h2 className="mt-3 font-display text-base font-semibold text-[#111111]">My Published Reports</h2>
          <p className="mt-1.5 text-xs text-[#525252]">View verified subject grades and export your official PDF transcript.</p>
          <div className="mt-4">
            <Button size="sm" onClick={() => onNavigate('/app/reports')}>View Transcript</Button>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
          <ClipboardCheck className="h-5 w-5 text-[#111111]" />
          <h2 className="mt-3 font-display text-base font-semibold text-[#111111]">Quizzes & Homework</h2>
          <p className="mt-1.5 text-xs text-[#525252]">Complete assigned quizzes and review your recorded attempt scores.</p>
          <div className="mt-4">
            <Button size="sm" variant="secondary" onClick={() => onNavigate('/app/assessments')}>Open Quizzes</Button>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
          <Atom className="h-5 w-5 text-[#111111]" />
          <h2 className="mt-3 font-display text-base font-semibold text-[#111111]">STEM Hub & Circuit Lab</h2>
          <p className="mt-1.5 text-xs text-[#525252]">Save low-bandwidth study packets offline and test DC circuit behaviour.</p>
          <div className="mt-4">
            <Button size="sm" variant="secondary" onClick={() => onNavigate('/app/stem')}>Launch STEM Hub</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
