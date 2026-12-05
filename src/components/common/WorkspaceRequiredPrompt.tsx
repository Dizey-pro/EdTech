import React, { useState } from 'react';
import { Building2, Play, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import { createSchoolWorkspace, seedSampleSchoolWorkspace } from '../../services/schoolService';
import type { CurriculumType, TermName } from '../../types/gradflow';
import { CURRICULA, TERMS } from '../../utils/constants';
import { Button } from './Button';
import { Input, Select } from './Input';
import { Modal } from './Modal';
import { WalkthroughVideoPlayer } from './WalkthroughVideoPlayer';

interface WorkspaceRequiredPromptProps {
  sectionTitle: string;
  sectionDescription: string;
  capabilities: string[];
  onNavigate: (path: string) => void;
}

export const WorkspaceRequiredPrompt: React.FC<WorkspaceRequiredPromptProps> = ({
  sectionTitle,
  sectionDescription,
  capabilities,
  onNavigate,
}) => {
  const { user, profile } = useAuth();
  const { reloadSchoolData, pushNotification } = useSchool();
  const [seeding, setSeeding] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [country, setCountry] = useState('Zimbabwe');
  const [curriculum, setCurriculum] = useState<CurriculumType>('ZIMSEC');
  const [currentTerm, setCurrentTerm] = useState<TermName>('Term 2');
  const [academicYear, setAcademicYear] = useState('2026');

  const handleSeed = async () => {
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
        message: 'Zambezi Heritage College is active across all workspace sections.',
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Setup Failed',
        message: err instanceof Error ? err.message : 'Unable to load sample school.',
        variant: 'error',
      });
    } finally {
      setSeeding(false);
    }
  };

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
      setCreateOpen(false);
      await reloadSchoolData();
      pushNotification({
        title: 'School Workspace Created',
        message: `${name} is now active.`,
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

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#737373]">
              <Building2 className="h-4 w-4 text-[#111111]" />
              <span>School Workspace Required · {sectionTitle}</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-[#111111]">{sectionTitle}</h2>
            <p className="mt-1.5 text-sm text-[#525252] leading-relaxed">{sectionDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button variant="secondary" onClick={() => setVideoOpen(true)}>
              <Play className="h-4 w-4" />
              <span>Watch How-To Video</span>
            </Button>
            <Button variant="secondary" onClick={() => setCreateOpen(true)}>
              Create New School
            </Button>
            <Button loading={seeding} onClick={handleSeed}>
              <Sparkles className="h-4 w-4" />
              <span>Load Sample School Data</span>
            </Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E5E5E5] pt-6 sm:grid-cols-3">
          {capabilities.map((cap, idx) => (
            <div key={cap} className="rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] p-4">
              <p className="font-mono text-xs text-[#737373]">0{idx + 1}</p>
              <p className="mt-1 text-xs font-medium text-[#111111] leading-relaxed">{cap}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#737373]">
          <span>Need to configure your account or switch workspaces?</span>
          <button
            type="button"
            onClick={() => onNavigate('/app/settings')}
            className="font-medium text-[#111111] underline underline-offset-4 cursor-pointer"
          >
            Open Account & School Settings
          </button>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create School Workspace"
        subtitle="Set up your school tenant to unlock this section."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="School Name"
            placeholder="e.g. Harare High Academy"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="School Code"
              placeholder="e.g. HHA-2026"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <Input label="Country" value={country} onChange={(e) => setCountry(e.target.value)} required />
          </div>
          <div className="grid grid-cols-3 gap-3">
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
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create School
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        title="How to Use GradFlow: Admin to Student"
        subtitle="Step-by-step video guide showing exact form fields, data entry, and workflows."
        maxWidthClass="max-w-5xl"
      >
        <WalkthroughVideoPlayer />
      </Modal>
    </div>
  );
};
