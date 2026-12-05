import React, { useMemo, useState } from 'react';
import { Eye, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { DataTable, type Column } from '../../components/common/DataTable';
import { Input, Select } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import {
  createStudent,
  fetchStudentContact,
  removeStudent,
  updateStudentRecord,
} from '../../services/studentService';
import type { StudentRecord } from '../../types/gradflow';

export const Students: React.FC = () => {
  const { user } = useAuth();
  const { activeSchool, activeRole, classes, students, loading, reloadSchoolData, pushNotification } =
    useSchool();
  const isAdmin = activeRole === 'admin';

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Create student state
  const [admissionNo, setAdmissionNo] = useState('');
  const [fullName, setFullName] = useState('');
  const [classId, setClassId] = useState(classes[0]?.id || '');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [attendanceRate, setAttendanceRate] = useState(95);
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [saving, setSaving] = useState(false);

  // View/Edit student + private guardian contact modal
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [editAdmissionNo, setEditAdmissionNo] = useState('');
  const [editFullName, setEditFullName] = useState('');
  const [editClassId, setEditClassId] = useState('');
  const [editGender, setEditGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [editStatus, setEditStatus] = useState<'active' | 'suspended' | 'graduated' | 'transferred'>('active');
  const [editAttendance, setEditAttendance] = useState(95);
  const [editGuardianName, setEditGuardianName] = useState('');
  const [editGuardianPhone, setEditGuardianPhone] = useState('');
  const [editGuardianEmail, setEditGuardianEmail] = useState('');
  const [loadingContact, setLoadingContact] = useState(false);
  const [updating, setUpdating] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (classFilter !== 'all' && s.classId !== classFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q)
      );
    });
  }, [students, search, classFilter]);

  const openDetails = async (stu: StudentRecord) => {
    setEditingStudent(stu);
    setEditAdmissionNo(stu.admissionNo);
    setEditFullName(stu.fullName);
    setEditClassId(stu.classId);
    setEditGender(stu.gender);
    setEditStatus(stu.status);
    setEditAttendance(stu.attendanceRate);
    setEditGuardianName('');
    setEditGuardianPhone('');
    setEditGuardianEmail('');

    if (activeSchool && isAdmin) {
      setLoadingContact(true);
      try {
        const contact = await fetchStudentContact(activeSchool.id, stu.id);
        if (contact) {
          setEditGuardianName(contact.guardianName || '');
          setEditGuardianPhone(contact.guardianPhone || '');
          setEditGuardianEmail(contact.guardianEmail || '');
        }
      } catch {
        // Non-admin or unseeded private contact
      } finally {
        setLoadingContact(false);
      }
    }
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user) return;
    const targetClass = classes.find((c) => c.id === (classId || classes[0]?.id));
    if (!targetClass) {
      pushNotification({
        title: 'Class Required',
        message: 'Create a class in Classes & Subjects before enrolling students.',
        variant: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      await createStudent(activeSchool.id, user.uid, {
        admissionNo: admissionNo || `STU-${Date.now().toString().slice(-4)}`,
        fullName,
        classId: targetClass.id,
        className: targetClass.name,
        gender,
        attendanceRate,
        guardianName: guardianName || 'Guardian',
        guardianPhone,
        guardianEmail,
      });
      setModalOpen(false);
      setAdmissionNo('');
      setFullName('');
      setGuardianName('');
      setGuardianPhone('');
      setGuardianEmail('');
      await reloadSchoolData();
      pushNotification({ title: 'Student Enrolled', message: fullName, variant: 'success' });
    } catch (err) {
      pushNotification({
        title: 'Enrollment Failed',
        message: err instanceof Error ? err.message : 'Unable to save student.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !editingStudent || !isAdmin) return;
    const targetClass = classes.find((c) => c.id === editClassId) || classes[0];
    if (!targetClass) return;

    setUpdating(true);
    try {
      await updateStudentRecord(activeSchool.id, editingStudent.id, {
        admissionNo: editAdmissionNo,
        fullName: editFullName,
        classId: targetClass.id,
        className: targetClass.name,
        gender: editGender,
        status: editStatus,
        attendanceRate: editAttendance,
        ...(editGuardianName.trim()
          ? {
              guardianName: editGuardianName,
              guardianPhone: editGuardianPhone,
              guardianEmail: editGuardianEmail,
            }
          : {}),
      });
      setEditingStudent(null);
      await reloadSchoolData();
      pushNotification({ title: 'Student Record Updated', message: editFullName, variant: 'success' });
    } catch (err) {
      pushNotification({
        title: 'Update Failed',
        message: err instanceof Error ? err.message : 'Unable to update student.',
        variant: 'error',
      });
    } finally {
      setUpdating(false);
    }
  };

  const columns: Column<StudentRecord>[] = [
    {
      key: 'admission',
      header: 'Admission No',
      render: (row) => <span className="font-mono text-xs text-[#525252]">{row.admissionNo}</span>,
    },
    {
      key: 'name',
      header: 'Student Name',
      render: (row) => <span className="font-medium text-[#111111]">{row.fullName}</span>,
    },
    {
      key: 'class',
      header: 'Class',
      render: (row) => <span>{row.className}</span>,
    },
    {
      key: 'gender',
      header: 'Gender',
      render: (row) => <span className="text-[#525252]">{row.gender}</span>,
    },
    {
      key: 'attendance',
      header: 'Attendance',
      align: 'right',
      render: (row) => <span className="font-mono">{row.attendanceRate}%</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <span className="capitalize text-xs text-[#525252]">{row.status}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right' as const,
      render: (row: StudentRecord) => (
        <div className="inline-flex items-center justify-end gap-1">
          <Button size="sm" variant="secondary" onClick={() => openDetails(row)}>
            <Eye className="h-3.5 w-3.5" />
            <span>{isAdmin ? 'Manage' : 'View'}</span>
          </Button>
          {isAdmin && (
            <Button
              size="sm"
              variant="ghost"
              onClick={async () => {
                if (!activeSchool) return;
                try {
                  await removeStudent(activeSchool.id, row.id);
                  await reloadSchoolData();
                  pushNotification({ title: 'Student Removed', message: row.fullName, variant: 'info' });
                } catch (err) {
                  pushNotification({
                    title: 'Removal Failed',
                    message: err instanceof Error ? err.message : 'Unable to delete student.',
                    variant: 'error',
                  });
                }
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A3A3A3]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or admission number..."
              className="w-full rounded-lg border border-[#E5E5E5] bg-white pl-9 pr-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
          >
            <option value="all">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {isAdmin && (
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Enroll Student</span>
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        loading={loading}
        emptyTitle="No matching students"
        emptyDescription="Enroll your first student or adjust the class filter."
      />

      {/* Enroll New Student Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Enroll New Student"
        subtitle="Guardian contact details are stored in a restricted private subcollection."
      >
        <form onSubmit={handleEnroll} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Admission Number"
              placeholder="e.g. ZHC-26-045"
              value={admissionNo}
              onChange={(e) => setAdmissionNo(e.target.value)}
              required
            />
            <Select
              label="Class / Form"
              value={classId || classes[0]?.id || ''}
              onChange={(e) => setClassId(e.target.value)}
              options={
                classes.length > 0
                  ? classes.map((c) => ({ label: c.name, value: c.id }))
                  : [{ label: 'No classes yet', value: '' }]
              }
            />
          </div>
          <Input
            label="Full Name"
            placeholder="e.g. Tatenda Muchena"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as 'Female' | 'Male' | 'Other')}
              options={[
                { label: 'Female', value: 'Female' },
                { label: 'Male', value: 'Male' },
                { label: 'Other', value: 'Other' },
              ]}
            />
            <Input
              label="Attendance Rate (%)"
              type="number"
              min={0}
              max={100}
              value={attendanceRate}
              onChange={(e) => setAttendanceRate(Number(e.target.value))}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 border-t border-[#E5E5E5] pt-4 sm:grid-cols-3">
            <Input
              label="Guardian Name (Private)"
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              required
            />
            <Input
              label="Guardian Phone"
              value={guardianPhone}
              onChange={(e) => setGuardianPhone(e.target.value)}
              placeholder="+263 ..."
            />
            <Input
              label="Guardian Email"
              type="email"
              value={guardianEmail}
              onChange={(e) => setGuardianEmail(e.target.value)}
              placeholder="parent@example.com"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Student
            </Button>
          </div>
        </form>
      </Modal>

      {/* View / Edit Student & Guardian Contact Modal */}
      <Modal
        open={Boolean(editingStudent)}
        onClose={() => setEditingStudent(null)}
        title={editingStudent ? editingStudent.fullName : 'Student Profile'}
        subtitle={
          isAdmin
            ? 'Update enrollment record and restricted guardian contact details.'
            : 'Read-only student summary (guardian PII restricted to administrators).'
        }
      >
        {editingStudent && (
          <form onSubmit={handleUpdateStudent} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Admission Number"
                disabled={!isAdmin}
                value={editAdmissionNo}
                onChange={(e) => setEditAdmissionNo(e.target.value)}
                required
              />
              <Select
                label="Class / Form"
                disabled={!isAdmin}
                value={editClassId}
                onChange={(e) => setEditClassId(e.target.value)}
                options={classes.map((c) => ({ label: c.name, value: c.id }))}
              />
            </div>
            <Input
              label="Full Name"
              disabled={!isAdmin}
              value={editFullName}
              onChange={(e) => setEditFullName(e.target.value)}
              required
            />
            <div className="grid grid-cols-3 gap-3">
              <Select
                label="Gender"
                disabled={!isAdmin}
                value={editGender}
                onChange={(e) => setEditGender(e.target.value as 'Female' | 'Male' | 'Other')}
                options={[
                  { label: 'Female', value: 'Female' },
                  { label: 'Male', value: 'Male' },
                  { label: 'Other', value: 'Other' },
                ]}
              />
              <Select
                label="Status"
                disabled={!isAdmin}
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(e.target.value as 'active' | 'suspended' | 'graduated' | 'transferred')
                }
                options={[
                  { label: 'Active', value: 'active' },
                  { label: 'Suspended', value: 'suspended' },
                  { label: 'Graduated', value: 'graduated' },
                  { label: 'Transferred', value: 'transferred' },
                ]}
              />
              <Input
                label="Attendance (%)"
                type="number"
                min={0}
                max={100}
                disabled={!isAdmin}
                value={editAttendance}
                onChange={(e) => setEditAttendance(Number(e.target.value))}
              />
            </div>

            {isAdmin && (
              <div className="border-t border-[#E5E5E5] pt-4 space-y-3">
                <p className="text-xs font-semibold text-[#111111]">
                  Private Guardian Contact {loadingContact ? '(Loading...)' : ''}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Input
                    label="Guardian Name"
                    value={editGuardianName}
                    onChange={(e) => setEditGuardianName(e.target.value)}
                    placeholder="Parent / Guardian"
                  />
                  <Input
                    label="Phone"
                    value={editGuardianPhone}
                    onChange={(e) => setEditGuardianPhone(e.target.value)}
                    placeholder="+263 ..."
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={editGuardianEmail}
                    onChange={(e) => setEditGuardianEmail(e.target.value)}
                    placeholder="parent@example.com"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditingStudent(null)}>
                Close
              </Button>
              {isAdmin && (
                <Button type="submit" loading={updating}>
                  Save Changes
                </Button>
              )}
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
