import React from 'react';
import { Button } from '../../components/common/Button';

export const Pricing: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const plans = [
    {
      audience: 'For Controlled School Pilots',
      name: 'Term Pilot Program',
      price: 'USD $0',
      cadence: '1 Academic Term (90-Day Evaluation)',
      summary: 'Designed for partner schools validating mark entry, PDF transcripts, and offline lesson planning.',
      limits: [
        'Up to 350 enrolled student records',
        'Up to 25 staff & teacher accounts',
        '10 GB compressed STEM resource storage',
        'ZIMSEC / Cambridge grading configuration',
        'Structured onboarding & pilot feedback review',
      ],
      cta: 'Apply for Pilot',
    },
    {
      audience: 'For Single Secondary Schools',
      name: 'Academic Core',
      price: 'Custom Quote',
      cadence: 'Per School · Billed Per Term',
      summary: 'Final subscription pricing is tailored after school interviews, enrolment size, and support needs.',
      limits: [
        'Unlimited mark entry & PDF report exports',
        'Offline-first Lesson Planner & PWA installation',
        'Auto-graded Question Bank & Quiz Engine',
        'Interactive STEM Lab & Tele-Teaching Q&A',
        'Full audit logs & tenant data isolation',
      ],
      cta: 'Request School Quote',
    },
    {
      audience: 'For School Trusts & Districts',
      name: 'Institution Multi-Campus',
      price: 'Custom Quote',
      cadence: 'Annual Institutional Agreement',
      summary: 'For multi-campus school groups needing shared curriculum libraries and dedicated onboarding.',
      limits: [
        'Multi-school tenant administration',
        'Custom grading scale & transcript templates',
        'Optional AI-assisted drafting quota packages',
        'On-site teacher training & migration support',
        'Dedicated incident response & backup verification',
      ],
      cta: 'Contact Institutional Team',
    },
  ];

  return (
    <div className="bg-[#F7F7F7] py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#737373]">Transparent Pilot & Licensing</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl text-balance">
            Start with a guided term pilot before committing to a school subscription
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#525252]">
            In keeping with our commitment to transparency, commercial term rates are confirmed only after reviewing school enrolment size, storage volume, and optional AI usage needs.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((plan, idx) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-7 flex flex-col justify-between ${
                idx === 1 ? 'border-[#111111] bg-white' : 'border-[#E5E5E5] bg-white'
              }`}
            >
              <div>
                <p className="text-xs font-medium text-[#737373]">{plan.audience}</p>
                <h2 className="mt-2 font-display text-xl font-semibold text-[#111111]">{plan.name}</h2>
                <p className="mt-4 font-mono text-2xl font-bold text-[#111111] tabular-nums">{plan.price}</p>
                <p className="mt-1 text-xs text-[#737373]">{plan.cadence}</p>
                <p className="mt-4 text-sm text-[#525252] leading-relaxed">{plan.summary}</p>

                <ul className="mt-6 space-y-2.5 border-t border-[#E5E5E5] pt-5 text-xs text-[#262626]">
                  {plan.limits.map((lim) => (
                    <li key={lim}>· {lim}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Button
                  variant={idx === 1 ? 'primary' : 'secondary'}
                  className="w-full"
                  onClick={() => onNavigate('/contact')}
                >
                  {plan.cta}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
