import React from 'react';
import { Atom, BookOpen, ClipboardCheck, FileSpreadsheet } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useSchool } from '../../hooks/useSchool';

export const TeacherDashboard: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { activeSchool, classes, subjects, students, marks } = useSchool();
  if (!activeSchool) return null;

  const draftMarks = marks.filter((m) => m.status === 'draft').length;
  const submittedMarks = marks.filter((m) => m.status === 'submitted').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Active Classes</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{classes.length}</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Assigned Subjects</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{subjects.length}</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Students in Roster</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{students.length}</p>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
          <p className="text-xs text-[#737373]">Markbook Queue</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111] tabular-nums">{draftMarks + submittedMarks}</p>
          <p className="mt-1 text-xs text-[#525252]">{draftMarks} drafts · {submittedMarks} submitted</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          {
            icon: FileSpreadsheet,
            title: 'Enter Term Marks & AI Remarks',
            desc: 'Record coursework and exam scores, compute ZIMSEC grades, and draft constructive remarks.',
            path: '/app/marks',
            cta: 'Open Mark Entry',
          },
          {
            icon: BookOpen,
            title: 'Offline Lesson Planner',
            desc: 'Build schemes of work and lesson plans cached locally in IndexedDB.',
            path: '/app/lessons',
            cta: 'Open Planner',
          },
          {
            icon: ClipboardCheck,
            title: 'Question Bank & Quizzes',
            desc: 'Author or draft objective questions and assign server-graded quizzes.',
            path: '/app/assessments',
            cta: 'Manage Assessments',
          },
          {
            icon: Atom,
            title: 'STEM Lab & Tele-Teaching',
            desc: 'Share low-bandwidth study packets and run the interactive DC Circuit Simulator.',
            path: '/app/stem',
            cta: 'Open STEM Hub',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.path} className="rounded-xl border border-[#E5E5E5] bg-white p-6 flex flex-col justify-between">
              <div>
                <Icon className="h-5 w-5 text-[#111111]" />
                <h2 className="mt-3 font-display text-base font-semibold text-[#111111]">{card.title}</h2>
                <p className="mt-1.5 text-xs text-[#525252] leading-relaxed">{card.desc}</p>
              </div>
              <div className="mt-5">
                <Button size="sm" variant="secondary" onClick={() => onNavigate(card.path)}>
                  {card.cta}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
