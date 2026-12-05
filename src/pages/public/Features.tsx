import React from 'react';
import { Atom, BookOpen, ClipboardCheck, FileSpreadsheet, ShieldCheck, Users } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { WalkthroughVideoPlayer } from '../../components/common/WalkthroughVideoPlayer';

export const Features: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const modules = [
    {
      index: '01',
      icon: FileSpreadsheet,
      title: 'Automated Grading & PDF Report Generation',
      details: [
        'Configured ZIMSEC and Cambridge grade boundaries with versioned rule preservation.',
        'Spreadsheet-style mark entry with keyboard navigation, absent-student handling, and draft states.',
        'Terminal locking once results are published by an administrator, with immutable audit logs.',
        'Server-side AI comment suggestions derived strictly from academic metrics for teacher approval.',
      ],
    },
    {
      index: '02',
      icon: BookOpen,
      title: 'Offline-First Curriculum & Lesson Planner',
      details: [
        'Organise schemes of work by Form level, subject, topic, and teaching week.',
        'Save drafts locally in IndexedDB so teachers can continue preparing during outages.',
        'Sync queue with retry tracking and explicit version-based conflict detection.',
        'Installable Progressive Web App with cached application shell.',
      ],
    },
    {
      index: '03',
      icon: Atom,
      title: 'Virtual STEM Lab & Tele-Teaching Hub',
      details: [
        'Interactive DC Electrical Circuit simulator built on HTML Canvas with live Ohm’s Law telemetry.',
        'Low-bandwidth study packets sized in kilobytes with explicit one-click offline caching.',
        'Moderated asynchronous Q&A discussion threads connecting teachers and students.',
      ],
    },
    {
      index: '04',
      icon: ClipboardCheck,
      title: 'Auto-Graded Assessments & Homework',
      details: [
        'Reusable question bank tagged by subject, topic, level, and difficulty tier.',
        'Authoritative server-side grading endpoint preventing client score manipulation.',
        'AI-assisted question drafting that remains unpublished until reviewed by a teacher.',
      ],
    },
  ];

  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#737373]">Platform Architecture</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl text-balance">
            Connected academic workflows for administrators, teachers, students, and parents
          </h1>
          <p className="mt-4 text-base text-[#525252] leading-relaxed">
            Every module writes to a single tenant-isolated school record so marks, lesson objectives, assessments, and progress reports stay aligned.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.index} className="rounded-xl border border-[#E5E5E5] bg-white p-7">
                <div className="flex items-center justify-between text-xs text-[#737373]">
                  <span className="font-mono">{m.index}</span>
                  <Icon className="h-4 w-4 text-[#111111]" />
                </div>
                <h2 className="mt-3 font-display text-lg font-semibold text-[#111111]">{m.title}</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#525252]">
                  {m.details.map((d, i) => (
                    <li key={i} className="leading-relaxed">
                      · {d}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-14">
          <div className="mb-6">
            <p className="text-xs font-medium text-[#737373]">Video Walkthrough</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111111]">
              End-to-end workflow from Admin setup to Student learning
            </h2>
          </div>
          <WalkthroughVideoPlayer />
        </div>

        <div className="mt-16 rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#737373]">
                <Users className="h-4 w-4 text-[#111111]" />
                <span>Four Dedicated Portals</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#111111]">
                Role-filtered navigation and permissions
              </h2>
              <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                Administrators manage school configuration and publication; teachers enter marks and author lessons; students complete quizzes and explore STEM labs; parents inspect published transcripts.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#737373]">
                <ShieldCheck className="h-4 w-4 text-[#111111]" />
                <span>Security & Data Minimization</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#111111]">
                Tenant-isolated rules and private PII paths
              </h2>
              <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                Contact information is separated into restricted subcollections, and AI drafting routes transmit only anonymised academic metrics without student names.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => onNavigate('/login')}>Sign In to Prototype</Button>
            <Button variant="secondary" onClick={() => onNavigate('/contact')}>Request Pilot Access</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
