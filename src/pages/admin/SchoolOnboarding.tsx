import React, { useState } from 'react';
import { Building2, Sparkles } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import { createSchoolWorkspace, seedSampleSchoolWorkspace } from '../../services/schoolService';
import type { CurriculumType, TermName } from '../../types/gradflow';
import { CURRICULA, TERMS } from '../../utils/constants';

export const SchoolOnboarding: React.FC = () => {
  const { user, profile } = useAuth();
  const { reloadSchoolData, pushNotification } = useSchool();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [country, setCountry] = useState('Zimbabwe');
  const [curriculum, setCurriculum] = useState<CurriculumType>('ZIMSEC');
  const [currentTerm, setCurrentTerm] = useState<TermName>('Term 2');
  const [academicYear, setAcademicYear] = useState('2026');
  const [creating, setCreating] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || name.trim().length < 2) return;
    setCreating(true);
    try {
      await createSchoolWorkspace({
        ownerUid: user.uid,
        ownerName: profile?.displayName || user.displayName || 'Administrator',
        name,
        code: code || 'SCH01',
        country,
        curriculum,
        currentTerm,
        academicYear,
      });
      await reloadSchoolData();
      pushNotification({
        title: 'School Workspace Created',
        message: `${name} is ready for configuration.`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Creation Failed',
        message: err instanceof Error ? err.message : 'Unable to create school.',
        variant: 'error',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleSeedSample = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedSampleSchoolWorkspace(
        user.uid,
        profile?.displayName || user.displayName || 'Principal'
      );
      await reloadSchoolData();
      pushNotification({
        title: 'Sample School Loaded',
        message: 'Zambezi Heritage College workspace is populated and ready.',
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Sample Setup Failed',
        message: err instanceof Error ? err.message : 'Unable to create sample workspace.',
        variant: 'error',
      });
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-medium text-[#737373]">
            <Building2 className="h-4 w-4 text-[#111111]" />
            <span>Step 1 · Create School Tenant</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-[#111111]">
            Configure a new school workspace
          </h2>
          <p className="mt-1 text-sm text-[#525252]">
            Establish your school identity, active term, and grading framework.
          </p>

          <form onSubmit={handleCreate} className="mt-6 space-y-4">
            <Input
              label="School Name"
              placeholder="e.g. Harare High Academy"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="School Code"
                placeholder="e.g. HHA-2026"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
              <Input
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Select
                label="Curriculum"
                value={curriculum}
                onChange={(e) => setCurriculum(e.target.value as CurriculumType)}
                options={CURRICULA.map((c) => ({ label: c, value: c }))}
              />
              <Select
                label="Active Term"
                value={currentTerm}
                onChange={(e) => setCurrentTerm(e.target.value as TermName)}
                options={TERMS.map((t) => ({ label: t, value: t }))}
              />
              <Input
                label="Academic Year"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                required
              />
            </div>
            <div className="pt-2">
              <Button type="submit" loading={creating}>
                Create School Workspace
              </Button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-[#111111] text-white p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#A3A3A3]">
              <Sparkles className="h-4 w-4 text-white" />
              <span>Instant Evaluation Workspace</span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">
              Load Zambezi Heritage College
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#D4D4D4]">
              Populate a complete Zimbabwean ZIMSEC secondary school workspace with Form 4 & Lower 6 classes, Physics/Maths/Chemistry subjects, enrolled students, markbook entries, an offline-ready lesson plan, auto-graded quiz, and STEM study packet.
            </p>
          </div>
          <div className="mt-8">
            <Button
              className="w-full bg-white text-[#111111] hover:bg-[#E5E5E5] border-white"
              loading={seeding}
              onClick={handleSeedSample}
            >
              Load Sample School Data
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
