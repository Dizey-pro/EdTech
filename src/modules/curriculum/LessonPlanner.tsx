import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CloudOff, Copy, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useSchool } from '../../hooks/useSchool';
import type { LessonPlan } from '../../types/gradflow';
import { LEVELS } from '../../utils/constants';
import { generateDocId } from '../../utils/validators';
import {
  deleteLessonPlan,
  loadLessonPlansOfflineFirst,
  saveLessonPlan,
  syncOfflineLessonPlans,
} from './curriculumService';

export const LessonPlanner: React.FC = () => {
  const { user, profile } = useAuth();
  const { activeSchool, subjects, pushNotification } = useSchool();
  const isOnline = useOnlineStatus();

  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [dataSource, setDataSource] = useState<'cloud' | 'offline-cache'>('cloud');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [filterSubject, setFilterSubject] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [subjectName, setSubjectName] = useState(subjects[0]?.name || 'Physics');
  const [level, setLevel] = useState<string>('Form 4');
  const [topic, setTopic] = useState('');
  const [objectives, setObjectives] = useState('');
  const [activities, setActivities] = useState('');
  const [materials, setMaterials] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [schemeWeek, setSchemeWeek] = useState(1);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [syncVersion, setSyncVersion] = useState(1);

  const refreshPlans = useCallback(async () => {
    if (!activeSchool) return;
    setLoading(true);
    try {
      const res = await loadLessonPlansOfflineFirst(activeSchool.id, isOnline);
      setPlans(res.plans.sort((a, b) => a.schemeWeek - b.schemeWeek));
      setPendingCount(res.pendingCount);
      setDataSource(res.source);
    } finally {
      setLoading(false);
    }
  }, [activeSchool, isOnline]);

  useEffect(() => {
    refreshPlans();
  }, [refreshPlans]);

  const handleManualSync = async () => {
    if (!activeSchool || !isOnline) return;
    setSyncing(true);
    try {
      const res = await syncOfflineLessonPlans(activeSchool.id);
      await refreshPlans();
      pushNotification({
        title: 'Offline Queue Synchronised',
        message: `Synced: ${res.syncedCount} · Conflicts: ${res.conflictCount} · Failed: ${res.failedCount}`,
        variant: res.conflictCount > 0 || res.failedCount > 0 ? 'warning' : 'success',
      });
    } finally {
      setSyncing(false);
    }
  };

  const openNewPlan = () => {
    setEditingId(null);
    setSubjectName(subjects[0]?.name || 'Physics');
    setLevel('Form 4');
    setTopic('');
    setObjectives('');
    setActivities('');
    setMaterials('');
    setDurationMinutes(45);
    setSchemeWeek(1);
    setStatus('draft');
    setSyncVersion(1);
    setModalOpen(true);
  };

  const openEditPlan = (plan: LessonPlan) => {
    setEditingId(plan.id);
    setSubjectName(plan.subjectName);
    setLevel(plan.level);
    setTopic(plan.topic);
    setObjectives(plan.objectives);
    setActivities(plan.activities);
    setMaterials(plan.materials || '');
    setDurationMinutes(plan.durationMinutes);
    setSchemeWeek(plan.schemeWeek);
    setStatus(plan.status);
    setSyncVersion(plan.syncVersion || 1);
    setModalOpen(true);
  };

  const handleDuplicate = async (plan: LessonPlan) => {
    if (!activeSchool || !user) return;
    const copy: LessonPlan = {
      ...plan,
      id: generateDocId('lp'),
      topic: `${plan.topic} (Copy)`,
      status: 'draft',
      syncVersion: 1,
    };
    const res = await saveLessonPlan(copy, isOnline);
    await refreshPlans();
    pushNotification({
      title: res.syncedImmediately ? 'Plan Duplicated & Synced' : 'Plan Duplicated Offline',
      message: copy.topic,
      variant: 'success',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user) return;

    const plan: LessonPlan = {
      id: editingId || generateDocId('lp'),
      schoolId: activeSchool.id,
      authorUid: user.uid,
      authorName: profile?.displayName || user.displayName || 'Teacher',
      subjectName,
      level,
      topic,
      objectives,
      activities,
      materials,
      durationMinutes,
      schemeWeek,
      status,
      syncVersion,
    };

    const res = await saveLessonPlan(plan, isOnline);
    setModalOpen(false);
    await refreshPlans();
    pushNotification({
      title: res.syncedImmediately ? 'Lesson Plan Synced' : 'Saved to IndexedDB Queue',
      message: res.syncedImmediately
        ? `${plan.topic} is synced with Firestore and cached locally.`
        : `${plan.topic} saved offline. Sync will retry when online.`,
      variant: res.syncedImmediately ? 'success' : 'info',
    });
  };

  const handleDelete = async (plan: LessonPlan) => {
    if (!activeSchool) return;
    await deleteLessonPlan(activeSchool.id, plan, isOnline);
    await refreshPlans();
    pushNotification({
      title: 'Lesson Plan Removed',
      message: plan.topic,
      variant: 'info',
    });
  };

  const handleToggleStatus = async (plan: LessonPlan) => {
    const nextStatus = plan.status === 'published' ? 'draft' : 'published';
    try {
      const res = await saveLessonPlan({ ...plan, status: nextStatus }, isOnline);
      await refreshPlans();
      pushNotification({
        title: nextStatus === 'published' ? 'Lesson Plan Published' : 'Moved to Draft',
        message: res.syncedImmediately ? plan.topic : `${plan.topic} queued offline.`,
        variant: 'info',
      });
    } catch (err) {
      pushNotification({
        title: 'Status Update Failed',
        message: err instanceof Error ? err.message : 'Unable to update lesson plan.',
        variant: 'error',
      });
    }
  };

  if (!activeSchool) return null;

  const q = searchQuery.trim().toLowerCase();
  const filteredPlans = plans.filter((p) => {
    if (filterSubject !== 'all' && p.subjectName !== filterSubject) return false;
    if (!q) return true;
    return (
      p.topic.toLowerCase().includes(q) ||
      p.objectives.toLowerCase().includes(q) ||
      p.subjectName.toLowerCase().includes(q)
    );
  });
  const subjectNames = Array.from(new Set(plans.map((p) => p.subjectName)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#737373]">
            {dataSource === 'cloud' ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#111111]" />
            ) : (
              <CloudOff className="h-3.5 w-3.5 text-[#111111]" />
            )}
            <span>
              {dataSource === 'cloud' ? 'Cloud + IndexedDB Cache Active' : 'Offline IndexedDB Mode'} · Pending Queue:{' '}
              <span className="font-mono font-semibold text-[#111111]">{pendingCount}</span>
            </span>
          </div>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#111111]">
            Schemes of Work & Lesson Plans
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pendingCount > 0 && isOnline && (
            <Button variant="secondary" size="sm" loading={syncing} onClick={handleManualSync}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Sync Queue ({pendingCount})</span>
            </Button>
          )}
          <Button size="sm" onClick={openNewPlan}>
            <Plus className="h-4 w-4" />
            <span>New Lesson Plan</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterSubject('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              filterSubject === 'all'
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#525252] border-[#E5E5E5] hover:text-[#111111]'
            }`}
          >
            All Subjects ({plans.length})
          </button>
          {subjectNames.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setFilterSubject(sub)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                filterSubject === sub
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#525252] border-[#E5E5E5] hover:text-[#111111]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search lesson topic..."
          className="w-full sm:w-64 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-8 text-center text-xs text-[#737373]">
          Loading cached and cloud lesson plans...
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-10 text-center">
          <p className="text-sm font-medium text-[#111111]">No lesson plans yet</p>
          <p className="mt-1 text-xs text-[#737373]">
            Create a structured lesson plan. Drafts persist in IndexedDB even when connectivity drops.
          </p>
          <div className="mt-4">
            <Button size="sm" onClick={openNewPlan}>Create First Plan</Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredPlans.map((plan) => (
            <div key={plan.id} className="rounded-xl border border-[#E5E5E5] bg-white p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#737373]">
                  <span>
                    Week {String(plan.schemeWeek).padStart(2, '0')} · {plan.subjectName} · {plan.level}
                  </span>
                  <span className="font-mono text-[#111111] capitalize">
                    {plan.syncState || 'synced'} · {plan.status}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-[#111111]">{plan.topic}</h3>
                <p className="mt-2 text-xs text-[#525252] whitespace-pre-line line-clamp-3">
                  {plan.objectives}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E5E5E5] pt-3.5 text-xs text-[#737373]">
                <span className="font-mono">{plan.durationMinutes} min · v{plan.syncVersion}</span>
                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="ghost" onClick={() => handleToggleStatus(plan)}>
                    {plan.status === 'published' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDuplicate(plan)} title="Duplicate plan">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(plan)} title="Delete plan">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => openEditPlan(plan)}>
                    Edit
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Lesson Plan' : 'New Lesson Plan'}
        subtitle="Automatically cached in IndexedDB for offline availability."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Subject"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              required
            />
            <Select
              label="Form / Level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              options={LEVELS.map((l) => ({ label: l, value: l }))}
            />
            <Input
              label="Scheme Week"
              type="number"
              min={1}
              max={52}
              value={schemeWeek}
              onChange={(e) => setSchemeWeek(Number(e.target.value))}
              required
            />
          </div>

          <Input
            label="Lesson Topic"
            placeholder="e.g. Direct Current Circuits & Potential Dividers"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
          />

          <Textarea
            label="Learning Objectives"
            rows={3}
            placeholder="List measurable syllabus objectives..."
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
            required
          />

          <Textarea
            label="Teaching Activities & Lesson Flow"
            rows={4}
            placeholder="Starter, guided inquiry, class practice, plenary..."
            value={activities}
            onChange={(e) => setActivities(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Materials / Resources"
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
              placeholder="e.g. Circuit simulator, notes"
            />
            <Input
              label="Duration (Minutes)"
              type="number"
              min={5}
              max={300}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              required
            />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
              options={[
                { label: 'Draft', value: 'draft' },
                { label: 'Published', value: 'published' },
              ]}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Lesson Plan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
