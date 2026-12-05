import React, { useEffect, useState } from 'react';
import { Building2, Check, Copy, Plus, Sparkles, UserCheck } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import { updateActiveSchool, updateUserDisplayName } from '../../services/authService';
import {
  createSchoolWorkspace,
  seedSampleSchoolWorkspace,
  updateSchoolSettings,
} from '../../services/schoolService';
import type { CurriculumType, TermName } from '../../types/gradflow';
import { CURRICULA, TERMS, ZIMSEC_O_LEVEL_SCALE } from '../../utils/constants';

export const SchoolSettings: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
  const {
    schools,
    activeSchool,
    activeRole,
    selectSchool,
    reloadSchoolData,
    pushNotification,
  } = useSchool();
  const isAdmin = activeRole === 'admin';

  // Account profile state
  const [displayName, setDisplayName] = useState(
    profile?.displayName || user?.displayName || ''
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  // Active school settings state
  const [name, setName] = useState(activeSchool?.name || '');
  const [code, setCode] = useState(activeSchool?.code || '');
  const [country, setCountry] = useState(activeSchool?.country || 'Zimbabwe');
  const [curriculum, setCurriculum] = useState<CurriculumType>(
    activeSchool?.curriculum || 'ZIMSEC'
  );
  const [currentTerm, setCurrentTerm] = useState<TermName>(
    activeSchool?.currentTerm || 'Term 2'
  );
  const [academicYear, setAcademicYear] = useState(activeSchool?.academicYear || '2026');
  const [gradingRuleVersion, setGradingRuleVersion] = useState(
    activeSchool?.gradingRuleVersion || 'ZIMSEC-2026-v1'
  );
  const [savingSchool, setSavingSchool] = useState(false);

  // Create new school modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newCountry, setNewCountry] = useState('Zimbabwe');
  const [newCurriculum, setNewCurriculum] = useState<CurriculumType>('ZIMSEC');
  const [newTerm, setNewTerm] = useState<TermName>('Term 2');
  const [newYear, setNewYear] = useState('2026');
  const [creatingSchool, setCreatingSchool] = useState(false);
  const [seedingSample, setSeedingSample] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
  }, [profile?.displayName, user?.displayName]);

  useEffect(() => {
    if (!activeSchool) return;
    setName(activeSchool.name);
    setCode(activeSchool.code);
    setCountry(activeSchool.country);
    setCurriculum(activeSchool.curriculum);
    setCurrentTerm(activeSchool.currentTerm);
    setAcademicYear(activeSchool.academicYear);
    setGradingRuleVersion(activeSchool.gradingRuleVersion);
  }, [activeSchool]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || displayName.trim().length < 1) return;
    setSavingProfile(true);
    try {
      await updateUserDisplayName(user.uid, displayName);
      await refreshProfile();
      pushNotification({
        title: 'Account Profile Saved',
        message: `Display name updated to ${displayName.trim()}.`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Profile Update Failed',
        message: err instanceof Error ? err.message : 'Unable to save profile.',
        variant: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      pushNotification({
        title: 'User ID',
        message: user.uid,
        variant: 'info',
      });
    }
  };

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !isAdmin) return;
    setSavingSchool(true);
    try {
      await updateSchoolSettings(activeSchool.id, {
        name,
        code,
        country,
        curriculum,
        currentTerm,
        academicYear,
        gradingRuleVersion,
      });
      await reloadSchoolData();
      pushNotification({
        title: 'School Settings Updated',
        message: `${name} · ${currentTerm}`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Settings Update Failed',
        message: err instanceof Error ? err.message : 'Unable to save settings.',
        variant: 'error',
      });
    } finally {
      setSavingSchool(false);
    }
  };

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || newName.trim().length < 2) return;
    setCreatingSchool(true);
    try {
      await createSchoolWorkspace({
        ownerUid: user.uid,
        ownerName: profile?.displayName || user.displayName || 'Administrator',
        name: newName,
        code: newCode || 'SCH01',
        country: newCountry,
        curriculum: newCurriculum,
        currentTerm: newTerm,
        academicYear: newYear,
      });
      setCreateOpen(false);
      setNewName('');
      setNewCode('');
      await reloadSchoolData();
      pushNotification({
        title: 'School Workspace Created',
        message: `${newName} is now your active workspace.`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Creation Failed',
        message: err instanceof Error ? err.message : 'Unable to create school.',
        variant: 'error',
      });
    } finally {
      setCreatingSchool(false);
    }
  };

  const handleSeedSample = async () => {
    if (!user) return;
    setSeedingSample(true);
    try {
      await seedSampleSchoolWorkspace(
        user.uid,
        profile?.displayName || user.displayName || 'Principal'
      );
      await reloadSchoolData();
      pushNotification({
        title: 'Sample School Loaded',
        message: 'Zambezi Heritage College is active across all sections.',
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Sample Load Failed',
        message: err instanceof Error ? err.message : 'Unable to load sample school.',
        variant: 'error',
      });
    } finally {
      setSeedingSample(false);
    }
  };

  const handleSwitchSchool = async (schoolId: string) => {
    if (!user) return;
    try {
      await updateActiveSchool(user.uid, schoolId);
      await selectSchool(schoolId);
      pushNotification({
        title: 'Active School Switched',
        message: 'Workspace records refreshed.',
        variant: 'info',
      });
    } catch (err) {
      pushNotification({
        title: 'Switch Failed',
        message: err instanceof Error ? err.message : 'Unable to switch school.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Account Profile & School Workspaces Switcher */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6">
          <div className="flex items-center gap-2 text-xs text-[#737373]">
            <UserCheck className="h-4 w-4 text-[#111111]" />
            <span>Account & Identity</span>
          </div>
          <h2 className="mt-2 font-display text-lg font-semibold text-[#111111]">
            Educator Profile
          </h2>
          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <Input
              label="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
            <Input label="Signed-In Email" value={user?.email || ''} disabled />
            <div>
              <label className="block text-xs font-medium text-[#262626] mb-1.5">
                Firebase User ID
              </label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={user?.uid || ''}
                  className="w-full rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 font-mono text-xs text-[#525252]"
                />
                <Button type="button" size="sm" variant="secondary" onClick={handleCopyUid}>
                  {copiedUid ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>
            <Button type="submit" size="sm" loading={savingProfile}>
              Save Profile
            </Button>
          </form>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#737373]">
                  <Building2 className="h-4 w-4 text-[#111111]" />
                  <span>Tenants & Onboarding</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-[#111111]">
                  School Workspaces ({schools.length})
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setCreateOpen(true)}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>New School</span>
                </Button>
                <Button size="sm" loading={seedingSample} onClick={handleSeedSample}>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Load Sample School</span>
                </Button>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {schools.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#D4D4D4] bg-[#F7F7F7] p-6 text-center">
                  <p className="text-sm font-medium text-[#111111]">
                    No school workspace configured yet
                  </p>
                  <p className="mt-1 text-xs text-[#525252]">
                    Create a school tenant or load Zambezi Heritage College to manage students, classes, marks, lesson plans, and assessments.
                  </p>
                </div>
              ) : (
                schools.map((sch) => {
                  const isActive = activeSchool?.id === sch.id;
                  return (
                    <div
                      key={sch.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 ${
                        isActive
                          ? 'border-[#111111] bg-[#F7F7F7]'
                          : 'border-[#E5E5E5] bg-white'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#111111]">{sch.name}</p>
                        <p className="font-mono text-xs text-[#737373]">
                          {sch.code} · {sch.curriculum} · {sch.currentTerm} {sch.academicYear}
                        </p>
                      </div>
                      {isActive ? (
                        <span className="font-mono text-xs font-semibold text-[#111111]">
                          Active
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleSwitchSchool(sch.id)}
                        >
                          Switch Workspace
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Active School Configuration & Grading Scale */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-[#111111]">
            School & Academic Configuration
          </h2>
          <p className="mt-1 text-xs text-[#737373]">
            {!activeSchool
              ? 'Select or create a school workspace above to configure term and curriculum settings.'
              : isAdmin
              ? 'Changes apply across term reporting and grading rules.'
              : 'Read-only view for non-administrators.'}
          </p>

          {activeSchool ? (
            <form onSubmit={handleSaveSchool} className="mt-6 space-y-4">
              <Input
                label="School Name"
                disabled={!isAdmin}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="School Code"
                  disabled={!isAdmin}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
                <Input
                  label="Country"
                  disabled={!isAdmin}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Select
                  label="Curriculum"
                  disabled={!isAdmin}
                  value={curriculum}
                  onChange={(e) => setCurriculum(e.target.value as CurriculumType)}
                  options={CURRICULA.map((c) => ({ label: c, value: c }))}
                />
                <Select
                  label="Current Term"
                  disabled={!isAdmin}
                  value={currentTerm}
                  onChange={(e) => setCurrentTerm(e.target.value as TermName)}
                  options={TERMS.map((t) => ({ label: t, value: t }))}
                />
                <Input
                  label="Academic Year"
                  disabled={!isAdmin}
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  required
                />
              </div>
              <Input
                label="Active Grading Rule Version"
                disabled={!isAdmin}
                value={gradingRuleVersion}
                onChange={(e) => setGradingRuleVersion(e.target.value)}
                required
              />
              {isAdmin && (
                <div className="pt-2">
                  <Button type="submit" loading={savingSchool}>
                    Save Configuration
                  </Button>
                </div>
              )}
            </form>
          ) : (
            <div className="mt-6 rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] p-6 text-xs text-[#525252]">
              Once a school is active, you can configure its current term, academic year, curriculum framework, and grading rule version here.
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6">
          <h3 className="font-display text-base font-semibold text-[#111111]">
            Configured Grading Scale
          </h3>
          <p className="mt-1 text-xs text-[#737373]">
            Weighting: 30% Coursework + 70% Examination (rounded half-up).
          </p>
          <div className="mt-4 overflow-hidden rounded-lg border border-[#E5E5E5]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F7F7F7]">
                  <th className="px-3 py-2 font-medium text-[#737373]">Grade</th>
                  <th className="px-3 py-2 font-medium text-[#737373]">Minimum Total</th>
                  <th className="px-3 py-2 font-medium text-[#737373]">Descriptor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {ZIMSEC_O_LEVEL_SCALE.map((row) => (
                  <tr key={row.grade}>
                    <td className="px-3 py-2.5 font-mono font-bold text-[#111111]">
                      {row.grade}
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">{row.minScore}%</td>
                    <td className="px-3 py-2.5 text-[#525252]">{row.descriptor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New School Workspace"
        subtitle="Creates an isolated multi-tenant academic workspace."
      >
        <form onSubmit={handleCreateSchool} className="space-y-4">
          <Input
            label="School Name"
            placeholder="e.g. Harare High Academy"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="School Code"
              placeholder="e.g. HHA-2026"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              required
            />
            <Input
              label="Country"
              value={newCountry}
              onChange={(e) => setNewCountry(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Curriculum"
              value={newCurriculum}
              onChange={(e) => setNewCurriculum(e.target.value as CurriculumType)}
              options={CURRICULA.map((c) => ({ label: c, value: c }))}
            />
            <Select
              label="Active Term"
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value as TermName)}
              options={TERMS.map((t) => ({ label: t, value: t }))}
            />
            <Input
              label="Academic Year"
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creatingSchool}>
              Create School
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
