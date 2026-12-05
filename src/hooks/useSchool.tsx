import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchClasses,
  fetchMySchools,
  fetchSchoolById,
  fetchSchoolMembers,
  fetchSubjects,
} from '../services/schoolService';
import { fetchMarks, fetchStudents } from '../services/studentService';
import type {
  AppNotification,
  Classroom,
  MarkRecord,
  School,
  SchoolMember,
  StudentRecord,
  SubjectRecord,
  UserRole,
} from '../types/gradflow';
import { useAuth } from './useAuth';

interface SchoolContextValue {
  schools: School[];
  activeSchool: School | null;
  members: SchoolMember[];
  classes: Classroom[];
  subjects: SubjectRecord[];
  students: StudentRecord[];
  marks: MarkRecord[];
  activeRole: UserRole;
  actualRole: UserRole;
  loading: boolean;
  notifications: AppNotification[];
  setPreviewRole: (role: UserRole) => void;
  selectSchool: (schoolId: string) => Promise<void>;
  reloadSchoolData: () => Promise<void>;
  pushNotification: (note: Omit<AppNotification, 'id' | 'createdAt'>) => void;
  dismissNotification: (id: string) => void;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, authReady } = useAuth();
  const [schools, setSchools] = useState<School[]>([]);
  const [activeSchool, setActiveSchool] = useState<School | null>(null);
  const [members, setMembers] = useState<SchoolMember[]>([]);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [subjects, setSubjects] = useState<SubjectRecord[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [actualRole, setActualRole] = useState<UserRole>('admin');
  const [previewRole, setPreviewRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const pushNotification = useCallback((note: Omit<AppNotification, 'id' | 'createdAt'>) => {
    const id = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setNotifications((prev) => [{ ...note, id, createdAt: Date.now() }, ...prev].slice(0, 5));
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const loadSchoolDetails = useCallback(async (school: School, uid: string) => {
    const [mems, cls, subs] = await Promise.all([
      fetchSchoolMembers(school.id),
      fetchClasses(school.id),
      fetchSubjects(school.id),
    ]);
    setMembers(mems);
    setClasses(cls);
    setSubjects(subs);

    const myMembership = mems.find((m) => m.uid === uid);
    const derivedRole: UserRole =
      myMembership?.role || (school.ownerId === uid ? 'admin' : 'teacher');
    setActualRole(derivedRole);

    const isStudentOrParent = derivedRole === 'student' || derivedRole === 'parent';
    const [stus, mrks] = await Promise.all([
      fetchStudents(school.id, isStudentOrParent ? { role: derivedRole, uid } : undefined),
      fetchMarks(school.id, isStudentOrParent, isStudentOrParent ? { role: derivedRole, uid } : undefined),
    ]);
    setStudents(stus);
    setMarks(mrks);
  }, []);

  const reloadSchoolData = useCallback(async () => {
    if (!authReady || !user) return;
    setLoading(true);
    try {
      const ownedSchools = await fetchMySchools(user.uid);
      let list = ownedSchools;

      if (profile?.activeSchoolId && !ownedSchools.some((s) => s.id === profile.activeSchoolId)) {
        const extra = await fetchSchoolById(profile.activeSchoolId);
        if (extra) list = [extra, ...ownedSchools];
      }

      setSchools(list);
      const chosen =
        list.find((s) => s.id === (activeSchool?.id || profile?.activeSchoolId)) || list[0] || null;
      setActiveSchool(chosen);

      if (chosen) {
        await loadSchoolDetails(chosen, user.uid);
      } else {
        setMembers([]);
        setClasses([]);
        setSubjects([]);
        setStudents([]);
        setMarks([]);
      }
    } catch (err) {
      pushNotification({
        title: 'Workspace Load Notice',
        message: err instanceof Error ? err.message : 'Unable to refresh school data.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [authReady, user, profile?.activeSchoolId, activeSchool?.id, loadSchoolDetails, pushNotification]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setSchools([]);
      setActiveSchool(null);
      setMembers([]);
      setClasses([]);
      setSubjects([]);
      setStudents([]);
      setMarks([]);
      return;
    }
    reloadSchoolData();
  }, [authReady, user?.uid]);

  const selectSchool = async (schoolId: string) => {
    if (!user) return;
    const found = schools.find((s) => s.id === schoolId) || (await fetchSchoolById(schoolId));
    if (!found) return;
    setLoading(true);
    try {
      setActiveSchool(found);
      setPreviewRole(null);
      await loadSchoolDetails(found, user.uid);
    } finally {
      setLoading(false);
    }
  };

  // Only School Admins can preview other role workspaces without changing real Firestore permissions
  const effectiveRole: UserRole =
    actualRole === 'admin' && previewRole ? previewRole : actualRole;

  return (
    <SchoolContext.Provider
      value={{
        schools,
        activeSchool,
        members,
        classes,
        subjects,
        students,
        marks,
        activeRole: effectiveRole,
        actualRole,
        loading,
        notifications,
        setPreviewRole: (role) => setPreviewRole(role),
        selectSchool,
        reloadSchoolData,
        pushNotification,
        dismissNotification,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export function useSchool(): SchoolContextValue {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider');
  return ctx;
}
