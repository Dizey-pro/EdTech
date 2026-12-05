import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { DataTable, type Column } from '../../components/common/DataTable';
import { Input, Select } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import {
  createClassroom,
  createSubject,
  deleteClassroom,
  deleteSubject,
  removeSchoolMember,
  upsertSchoolMember,
} from '../../services/schoolService';
import type { Classroom, SchoolMember, SubjectRecord, UserRole } from '../../types/gradflow';
import { LEVELS } from '../../utils/constants';

export const AcademicsManager: React.FC = () => {
  const { user } = useAuth();
  const { activeSchool, classes, subjects, members, reloadSchoolData, pushNotification } =
    useSchool();
  const [tab, setTab] = useState<'classes' | 'subjects' | 'staff'>('classes');
  const [saving, setSaving] = useState(false);

  // Class modal
  const [clsOpen, setClsOpen] = useState(false);
  const [clsName, setClsName] = useState('');
  const [clsLevel, setClsLevel] = useState('Form 4');
  const [clsStream, setClsStream] = useState('Sciences');
  const [clsTeacher, setClsTeacher] = useState('');
  const [clsCapacity, setClsCapacity] = useState(35);

  // Subject modal
  const [subOpen, setSubOpen] = useState(false);
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subDept, setSubDept] = useState('Sciences');
  const [subLevel, setSubLevel] = useState('Form 4');
  const [subTeacher, setSubTeacher] = useState('');

  // Member modal
  const [memOpen, setMemOpen] = useState(false);
  const [memUid, setMemUid] = useState('');
  const [memName, setMemName] = useState('');
  const [memRole, setMemRole] = useState<UserRole>('teacher');
  const [memDept, setMemDept] = useState('Sciences');

  if (!activeSchool) return null;

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createClassroom(activeSchool.id, {
        name: clsName,
        level: clsLevel,
        stream: clsStream,
        teacherName: clsTeacher || 'Assigned Teacher',
        capacity: clsCapacity,
      });
      setClsOpen(false);
      setClsName('');
      setClsTeacher('');
      await reloadSchoolData();
      pushNotification({ title: 'Class Created', message: clsName, variant: 'success' });
    } catch (err) {
      pushNotification({
        title: 'Class Creation Failed',
        message: err instanceof Error ? err.message : 'Unable to save class.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createSubject(activeSchool.id, {
        code: subCode,
        name: subName,
        department: subDept,
        level: subLevel,
        teacherName: subTeacher || 'Department Lead',
      });
      setSubOpen(false);
      setSubCode('');
      setSubName('');
      setSubTeacher('');
      await reloadSchoolData();
      pushNotification({
        title: 'Subject Added',
        message: `${subCode} · ${subName}`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Subject Creation Failed',
        message: err instanceof Error ? err.message : 'Unable to save subject.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertSchoolMember(activeSchool.id, {
        uid: memUid,
        displayName: memName,
        role: memRole,
        department: memDept,
      });
      setMemOpen(false);
      setMemUid('');
      setMemName('');
      await reloadSchoolData();
      pushNotification({
        title: 'Member Role Saved',
        message: `${memName} (${memRole})`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Member Assignment Failed',
        message: err instanceof Error ? err.message : 'Unable to assign member role.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const classCols: Column<Classroom>[] = [
    { key: 'name', header: 'Class Name', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'level', header: 'Level', render: (r) => <span>{r.level}</span> },
    { key: 'stream', header: 'Stream', render: (r) => <span>{r.stream}</span> },
    { key: 'teacher', header: 'Class Teacher', render: (r) => <span>{r.teacherName}</span> },
    {
      key: 'capacity',
      header: 'Capacity',
      align: 'right',
      render: (r) => <span className="font-mono">{r.capacity}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={async () => {
            try {
              await deleteClassroom(activeSchool.id, r.id);
              await reloadSchoolData();
              pushNotification({ title: 'Class Removed', message: r.name, variant: 'info' });
            } catch (err) {
              pushNotification({
                title: 'Delete Failed',
                message: err instanceof Error ? err.message : 'Unable to remove class.',
                variant: 'error',
              });
            }
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  const subjectCols: Column<SubjectRecord>[] = [
    {
      key: 'code',
      header: 'Syllabus Code',
      render: (r) => <span className="font-mono text-xs">{r.code}</span>,
    },
    { key: 'name', header: 'Subject', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'dept', header: 'Department', render: (r) => <span>{r.department}</span> },
    { key: 'level', header: 'Level', render: (r) => <span>{r.level}</span> },
    { key: 'teacher', header: 'Subject Lead', render: (r) => <span>{r.teacherName}</span> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={async () => {
            try {
              await deleteSubject(activeSchool.id, r.id);
              await reloadSchoolData();
              pushNotification({ title: 'Subject Removed', message: r.name, variant: 'info' });
            } catch (err) {
              pushNotification({
                title: 'Delete Failed',
                message: err instanceof Error ? err.message : 'Unable to remove subject.',
                variant: 'error',
              });
            }
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  const memberCols: Column<SchoolMember>[] = [
    { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.displayName}</span> },
    { key: 'role', header: 'Role', render: (r) => <span className="capitalize">{r.role}</span> },
    { key: 'dept', header: 'Department', render: (r) => <span>{r.department || '—'}</span> },
    {
      key: 'uid',
      header: 'User ID',
      render: (r) => <span className="font-mono text-xs text-[#737373]">{r.uid}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) =>
        r.uid !== activeSchool.ownerId ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              try {
                await removeSchoolMember(activeSchool.id, r.uid);
                await reloadSchoolData();
                pushNotification({
                  title: 'Member Removed',
                  message: r.displayName,
                  variant: 'info',
                });
              } catch (err) {
                pushNotification({
                  title: 'Remove Failed',
                  message: err instanceof Error ? err.message : 'Unable to remove member.',
                  variant: 'error',
                });
              }
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <span className="font-mono text-xs text-[#737373]">Owner</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5">
        <div className="flex items-center gap-1 rounded-lg bg-[#F7F7F7] p-1 border border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => setTab('classes')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'classes' ? 'bg-[#111111] text-white' : 'text-[#525252]'
            }`}
          >
            Classes ({classes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('subjects')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'subjects' ? 'bg-[#111111] text-white' : 'text-[#525252]'
            }`}
          >
            Subjects ({subjects.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('staff')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'staff' ? 'bg-[#111111] text-white' : 'text-[#525252]'
            }`}
          >
            Members & Roles ({members.length})
          </button>
        </div>

        <Button
          size="sm"
          onClick={() => {
            if (tab === 'classes') setClsOpen(true);
            else if (tab === 'subjects') setSubOpen(true);
            else setMemOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>
            {tab === 'classes'
              ? 'Add Class'
              : tab === 'subjects'
              ? 'Add Subject'
              : 'Assign Member'}
          </span>
        </Button>
      </div>

      {tab === 'classes' && <DataTable columns={classCols} rows={classes} rowKey={(r) => r.id} />}
      {tab === 'subjects' && (
        <DataTable columns={subjectCols} rows={subjects} rowKey={(r) => r.id} />
      )}
      {tab === 'staff' && <DataTable columns={memberCols} rows={members} rowKey={(r) => r.id} />}

      <Modal open={clsOpen} onClose={() => setClsOpen(false)} title="Create Class / Form">
        <form onSubmit={handleAddClass} className="space-y-4">
          <Input
            label="Class Name"
            placeholder="e.g. Form 4B"
            value={clsName}
            onChange={(e) => setClsName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Level"
              value={clsLevel}
              onChange={(e) => setClsLevel(e.target.value)}
              options={LEVELS.map((l) => ({ label: l, value: l }))}
            />
            <Input
              label="Stream"
              value={clsStream}
              onChange={(e) => setClsStream(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Class Teacher"
              value={clsTeacher}
              onChange={(e) => setClsTeacher(e.target.value)}
              required
            />
            <Input
              label="Capacity"
              type="number"
              min={1}
              max={200}
              value={clsCapacity}
              onChange={(e) => setClsCapacity(Number(e.target.value))}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setClsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Class
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={subOpen} onClose={() => setSubOpen(false)} title="Create Subject">
        <form onSubmit={handleAddSubject} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Syllabus Code"
              placeholder="e.g. 4025"
              value={subCode}
              onChange={(e) => setSubCode(e.target.value)}
              required
            />
            <Input
              label="Subject Name"
              placeholder="e.g. Biology"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Department"
              value={subDept}
              onChange={(e) => setSubDept(e.target.value)}
              required
            />
            <Select
              label="Level"
              value={subLevel}
              onChange={(e) => setSubLevel(e.target.value)}
              options={LEVELS.map((l) => ({ label: l, value: l }))}
            />
          </div>
          <Input
            label="Lead Teacher"
            value={subTeacher}
            onChange={(e) => setSubTeacher(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setSubOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Subject
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={memOpen} onClose={() => setMemOpen(false)} title="Assign School Member Role">
        <form onSubmit={handleAddMember} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#262626]">Firebase User UID</span>
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setMemUid(user.uid);
                    if (!memName) setMemName(user.displayName || 'School Member');
                  }}
                  className="text-xs text-[#525252] underline cursor-pointer"
                >
                  Use My UID
                </button>
              )}
            </div>
            <input
              value={memUid}
              onChange={(e) => setMemUid(e.target.value)}
              placeholder="User's UID"
              required
              className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
          <Input
            label="Full Name"
            value={memName}
            onChange={(e) => setMemName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Role"
              value={memRole}
              onChange={(e) => setMemRole(e.target.value as UserRole)}
              options={[
                { label: 'Teacher', value: 'teacher' },
                { label: 'Admin', value: 'admin' },
                { label: 'Student', value: 'student' },
                { label: 'Parent', value: 'parent' },
              ]}
            />
            <Input
              label="Department"
              value={memDept}
              onChange={(e) => setMemDept(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setMemOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Membership
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
