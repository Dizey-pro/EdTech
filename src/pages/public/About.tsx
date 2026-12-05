import React from 'react';
import { Button } from '../../components/common/Button';

export const About: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-5xl px-6">
        <p className="text-xs font-medium text-[#737373]">About GradFlow</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl text-balance">
          Built around the real operational constraints of Zimbabwean and regional schools
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#525252]">
          GradFlow Education Cloud started with a practical observation: teachers spend hours re-typing term marks across paper markbooks and spreadsheets, while unreliable power or bandwidth makes cloud-only tools brittle during the school day.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-6 flex items-center gap-5">
            <img
              src="/src/assets/images/avatar_admin_director_1796502064588.jpg"
              alt="Academic governance and school administration leadership"
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-xl object-cover border border-[#E5E5E5] shrink-0"
            />
            <div>
              <p className="text-sm font-semibold text-[#111111]">Academic Governance First</p>
              <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                Designed with school heads and senior teachers so grading rules, term approvals, and audit trails remain accountable.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-6 flex items-center gap-5">
            <img
              src="/src/assets/images/avatar_stem_teacher_1796502064989.jpg"
              alt="STEM educator using low-bandwidth teaching materials"
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-xl object-cover border border-[#E5E5E5] shrink-0"
            />
            <div>
              <p className="text-sm font-semibold text-[#111111]">Low-Bandwidth STEM Equity</p>
              <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                Lightweight HTML Canvas simulations and kilobyte-sized study notes help science departments teach interactively without heavy video streaming.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-[#E5E5E5] pt-10">
          <h2 className="font-display text-xl font-semibold text-[#111111]">
            Staged Pilot Rollout Principles
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#E5E5E5] p-5">
              <p className="font-mono text-xs text-[#737373]">Release 1</p>
              <h3 className="mt-1.5 text-sm font-semibold text-[#111111]">Academic Operations</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                Student records, mark entry, rule-versioned calculations, PDF transcripts, and role-based access control.
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E5E5] p-5">
              <p className="font-mono text-xs text-[#737373]">Release 2</p>
              <h3 className="mt-1.5 text-sm font-semibold text-[#111111]">Teaching Productivity</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                Schemes of work, offline IndexedDB lesson drafts, sync queues, and objective formative assessments.
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E5E5] p-5">
              <p className="font-mono text-xs text-[#737373]">Release 3</p>
              <h3 className="mt-1.5 text-sm font-semibold text-[#111111]">Learning Expansion</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                Interactive STEM simulations, compressed resource sharing, and teacher-reviewed AI drafting assistance.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex gap-3">
          <Button onClick={() => onNavigate('/contact')}>Schedule a School Walkthrough</Button>
          <Button variant="secondary" onClick={() => onNavigate('/pricing')}>View Pilot Terms</Button>
        </div>
      </div>
    </div>
  );
};
