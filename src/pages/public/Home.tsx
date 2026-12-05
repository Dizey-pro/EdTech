import React, { useState } from 'react';
import { ArrowRight, BookOpen, Check, ClipboardCheck, Cpu, FileText, Play, WifiOff } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { WalkthroughVideoPlayer } from '../../components/common/WalkthroughVideoPlayer';

interface HomeProps {
  onNavigate: (path: string) => void;
}

const DEMO_TABS = [
  {
    id: 'marks',
    label: 'Mark Entry',
    title: 'Spreadsheet-Style Mark Entry & Rule Validation',
    description:
      'Enter coursework and examination scores once. Totals and ZIMSEC/Cambridge grades compute automatically using the school’s locked grading-rule version.',
    headers: ['Admission No', 'Student', 'Coursework (30%)', 'Exam (70%)', 'Total', 'Grade'],
    rows: [
      ['ZHC-26-014', 'Anesu Mupfumi', '82%', '78%', '79%', 'A'],
      ['ZHC-26-019', 'Tadiwanashe Sibanda', '68%', '64%', '65%', 'B'],
      ['ZHC-26-022', 'Kudzai Ndlovu', '54%', '48%', '50%', 'D'],
    ],
  },
  {
    id: 'lessons',
    label: 'Offline Lesson Planner',
    title: 'IndexedDB-Backed Schemes of Work & Lesson Plans',
    description:
      'Prepare and edit lesson plans without an active connection. Drafts save to browser IndexedDB and queue cleanly for sync when connectivity returns.',
    headers: ['Week', 'Subject', 'Topic', 'Duration', 'Sync State'],
    rows: [
      ['Week 04', 'Physics · Form 4', 'Direct Current Circuits & Ohm’s Law', '45 min', 'Synced'],
      ['Week 05', 'Mathematics · Form 4', 'Quadratic Equations & Graphs', '45 min', 'Pending Sync'],
      ['Week 06', 'Chemistry · Form 4', 'Acid-Base Titration Molarity', '60 min', 'Local Draft'],
    ],
  },
  {
    id: 'assessments',
    label: 'Assessment Engine',
    title: 'Server-Graded Quizzes & Topic Diagnostics',
    description:
      'Build objective quizzes from a tagged question bank. Submissions are graded on the server so students cannot tamper with scores.',
    headers: ['Assessment', 'Topic', 'Questions', 'Attempts Allowed', 'Status'],
    rows: [
      ['DC Circuits Checkpoint', 'Current Electricity', '12 items', '3 max', 'Published'],
      ['Algebraic Indices Drill', 'Indices & Surds', '10 items', '2 max', 'Published'],
      ['Stoichiometry Pre-Lab', 'Mole Concept', '8 items', '1 max', 'Draft'],
    ],
  },
];

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const [activeDemo, setActiveDemo] = useState(DEMO_TABS[0].id);
  const currentDemo = DEMO_TABS.find((t) => t.id === activeDemo) ?? DEMO_TABS[0];

  return (
    <div className="bg-white text-[#111111]">
      {/* Hero Section */}
      <section className="border-b border-[#E5E5E5] bg-[#F7F7F7]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#737373]">
                GradFlow Education Cloud · Zimbabwe & Regional Schools
              </p>
              <h1
                className="mt-4 font-display font-bold tracking-tight text-[#111111] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', lineHeight: 1.08 }}
              >
                Run Your School. Simplify Learning.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#525252]">
                Manage academic results, prepare lessons offline, assess student progress, and organise STEM resources in one connected workspace built for modern schools.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => onNavigate('/features')}>
                  <span>Explore the Platform</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    document.getElementById('walkthrough-video')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <Play className="h-4 w-4" />
                  <span>Watch System Video</span>
                </Button>
              </div>
              <p className="mt-6 text-xs text-[#737373]">
                Less paperwork · Consistent grading rules · Offline-aware lesson drafts
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#262626]">
                <img
                  src="/src/assets/images/hero_campus_architecture_1796502064497.jpg"
                  alt="Modern secondary school architectural campus pavilion"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
                  <p className="text-xs font-medium text-[#E5E5E5]">Unified Academic Workspace</p>
                  <p className="mt-1 text-sm font-semibold">
                    Results, Lesson Planning, Assessments, and STEM Lab in one tenant-isolated system.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules Asymmetric Bento */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl text-balance">
            Four connected capabilities built into a single school workspace
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#525252]">
            Designed to replace fragmented spreadsheets, paper markbooks, and disconnected file shares with authorised academic workflows.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Module 1 — Large Span */}
          <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] bg-white overflow-hidden flex flex-col justify-between">
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs text-[#737373]">
                <span>01. Academic Operations</span>
                <FileText className="h-4 w-4 text-[#111111]" />
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#111111]">
                Results & Report Generation
              </h3>
              <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                Teachers enter coursework and exam scores once. GradFlow applies versioned school grading rules, records audit trails, generates printable PDF reports, and offers optional AI-assisted comment drafts for teacher approval.
              </p>
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#262626]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Automated grade calculations</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Term & rule-version locking</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Printable jsPDF transcripts</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Immutable correction audit logs</li>
              </ul>
            </div>
            <div className="h-52 border-t border-[#E5E5E5] bg-[#F7F7F7]">
              <img
                src="/src/assets/images/module_academic_ledger_1796502063706.jpg"
                alt="Academic examination ledger and minimalist stationery"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Module 2 — Right Span */}
          <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373]">
                <span>02. Teaching Productivity</span>
                <BookOpen className="h-4 w-4 text-[#111111]" />
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#111111]">
                Offline-First Lesson Planner
              </h3>
              <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                Prepare schemes of work and structured lesson plans even when school internet connectivity drops. IndexedDB persistence preserves every draft locally until synchronised.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-[#262626]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Organised by Form, Subject, and Scheme Week</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Explicit Synced / Pending / Conflict states</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Installable Progressive Web App shell</li>
              </ul>
            </div>
            <div className="mt-8 border-t border-[#E5E5E5] pt-4 flex items-center justify-between text-xs text-[#525252]">
              <span>IndexedDB Local Persistence</span>
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="font-medium text-[#111111] hover:underline cursor-pointer"
              >
                Try Planner →
              </button>
            </div>
          </div>

          {/* Module 3 — Left Lower Span */}
          <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373]">
                <span>03. Assessment Engine</span>
                <ClipboardCheck className="h-4 w-4 text-[#111111]" />
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#111111]">
                Auto-Graded Assessments & Homework
              </h3>
              <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                Tag reusable MCQ and True/False questions by topic and difficulty, set due dates and attempt limits, and review topic-level class performance charts.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-[#262626]">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Server-side objective grading</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> AI-drafted questions reviewed by teachers</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111111]" /> Transparent support flags for teachers</li>
              </ul>
            </div>
          </div>

          {/* Module 4 — Right Lower Span */}
          <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-[#737373]">
                  <span>04. Practical STEM Access</span>
                  <Cpu className="h-4 w-4 text-[#111111]" />
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#111111]">
                  Virtual STEM Lab & Tele-Teaching
                </h3>
                <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                  Deliver interactive HTML Canvas circuit simulations, compressed low-bandwidth study packets, and moderated asynchronous Q&A discussions.
                </p>
              </div>
              <div className="mt-6 text-xs text-[#737373]">
                DC Circuit Sandbox · Offline Study Packets · Moderated Q&A
              </div>
            </div>
            <div className="sm:col-span-5 bg-[#F7F7F7] border-t sm:border-t-0 sm:border-l border-[#E5E5E5] min-h-[200px]">
              <img
                src="/src/assets/images/module_stem_optics_1796502064183.jpg"
                alt="Scientific electrical circuit apparatus and prism hardware"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#E5E5E5] bg-[#F7F7F7]">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              How schools adopt GradFlow in stages
            </h2>
            <p className="mt-2 text-sm text-[#525252]">
              Begin with core student records and term reporting, then activate lesson planning and assessments without disrupting teaching.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-5">
            {[
              { step: '01', title: 'Configure School', desc: 'Set academic year, term, ZIMSEC or Cambridge curriculum, and grading rules.' },
              { step: '02', title: 'Organise Roster', desc: 'Add classes, subjects, staff roles, and enrolled student records.' },
              { step: '03', title: 'Enter & Verify', desc: 'Record coursework and exam marks with validation and audit history.' },
              { step: '04', title: 'Plan & Assess', desc: 'Create offline-ready lesson plans, quizzes, and STEM study materials.' },
              { step: '05', title: 'Publish Reports', desc: 'Approve final results, export PDF transcripts, and share parent access.' },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-[#E5E5E5] bg-white p-5">
                <p className="font-mono text-xs font-semibold text-[#737373]">{item.step}</p>
                <h3 className="mt-2 text-sm font-semibold text-[#111111]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* End-to-End Walkthrough Video */}
      <section id="walkthrough-video" className="mx-auto max-w-7xl px-6 pt-20 pb-4">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#737373]">End-to-End System Walkthrough</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl text-balance">
              Watch how GradFlow runs from School Admin to Student
            </h2>
          </div>
          <p className="text-xs text-[#737373] max-w-sm">
            Select any chapter to jump straight to School Admin setup, Teacher mark entry, Admin publishing, or Student STEM learning.
          </p>
        </div>
        <WalkthroughVideoPlayer />
      </section>

      {/* Interactive Product Demonstration */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#737373]">Product Demonstration Preview</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Inspect the real workspace workflows
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] p-1">
            {DEMO_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDemo(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeDemo === tab.id
                    ? 'bg-[#111111] text-white'
                    : 'text-[#525252] hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
          <div className="border-b border-[#E5E5E5] bg-[#F7F7F7] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#111111]">{currentDemo.title}</h3>
              <p className="mt-0.5 text-xs text-[#525252]">{currentDemo.description}</p>
            </div>
            <span className="text-xs font-mono text-[#737373] whitespace-nowrap">Sample Preview Data</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E5E5]">
                  {currentDemo.headers.map((h) => (
                    <th key={h} className="px-6 py-3 text-xs font-medium text-[#737373] whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {currentDemo.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F7F7F7]/60">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-6 py-3.5 text-sm text-[#111111] tabular-nums whitespace-nowrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Transparent Offline Capability Matrix */}
      <section className="border-t border-[#E5E5E5] bg-[#111111] text-white">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex items-start gap-3">
            <WifiOff className="h-5 w-5 text-white shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Clear, honest offline boundaries
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#D4D4D4] leading-relaxed">
                GradFlow distinguishes clearly between local browser workflows and operations that require server verification.
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#262626] bg-[#181818] p-6">
              <p className="text-xs font-medium text-[#A3A3A3]">Works Offline</p>
              <h3 className="mt-2 text-base font-semibold text-white">Lesson Drafts & Circuit Lab</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#D4D4D4]">
                Create and edit lesson plans stored in IndexedDB, inspect queued sync changes, and run interactive HTML Canvas circuit simulations without internet access.
              </p>
            </div>
            <div className="rounded-xl border border-[#262626] bg-[#181818] p-6">
              <p className="text-xs font-medium text-[#A3A3A3]">Requires Prior Caching</p>
              <h3 className="mt-2 text-base font-semibold text-white">STEM Study Packets & App Shell</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#D4D4D4]">
                Opened once while online, the PWA shell and explicitly saved STEM study packets remain readable from IndexedDB and Service Worker cache.
              </p>
            </div>
            <div className="rounded-xl border border-[#262626] bg-[#181818] p-6">
              <p className="text-xs font-medium text-[#A3A3A3]">Requires Internet Connection</p>
              <h3 className="mt-2 text-base font-semibold text-white">Auth, Publishing & AI Drafting</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#D4D4D4]">
                Google sign-in, authoritative server quiz grading, official mark publication, audit logs, and Gemini AI comment/question drafting require server connectivity.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#262626] pt-8">
            <p className="text-sm text-[#D4D4D4]">
              Ready to evaluate GradFlow with your school’s academic structure?
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => onNavigate('/login')}>
                Sign In to Workspace
              </Button>
              <Button
                className="bg-white text-[#111111] hover:bg-[#E5E5E5] border-white"
                onClick={() => onNavigate('/contact')}
              >
                Request School Demo
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
