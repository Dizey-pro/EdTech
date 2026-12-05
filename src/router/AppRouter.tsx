import React, { useCallback, useEffect, useState } from 'react';
import { LoadingSpinner } from '../components/common/Loading';
import { WorkspaceRequiredPrompt } from '../components/common/WorkspaceRequiredPrompt';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { useAuth } from '../hooks/useAuth';
import { useSchool } from '../hooks/useSchool';
import { QuizWorkspace } from '../modules/assessments/QuizWorkspace';
import { LessonPlanner } from '../modules/curriculum/LessonPlanner';
import { ReportBuilder } from '../modules/reports/ReportBuilder';
import { ReportPreview } from '../modules/reports/ReportPreview';
import { StemHubWorkspace } from '../modules/stem/StemHubWorkspace';
import { AcademicsManager } from '../pages/admin/AcademicsManager';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { SchoolOnboarding } from '../pages/admin/SchoolOnboarding';
import { SchoolSettings } from '../pages/admin/SchoolSettings';
import { Students } from '../pages/admin/Students';
import { ForgotPassword } from '../pages/auth/ForgotPassword';
import { Login } from '../pages/auth/Login';
import { Register } from '../pages/auth/Register';
import { ParentDashboard } from '../pages/parent/ParentDashboard';
import { About } from '../pages/public/About';
import { Contact } from '../pages/public/Contact';
import { Features } from '../pages/public/Features';
import { Home } from '../pages/public/Home';
import { NotFound } from '../pages/public/NotFound';
import { Pricing } from '../pages/public/Pricing';
import { StudentDashboard } from '../pages/student/StudentDashboard';
import { TeacherDashboard } from '../pages/teacher/TeacherDashboard';
import { ProtectedRoute } from './ProtectedRoute';

export const AppRouter: React.FC = () => {
  const { user } = useAuth();
  const { activeSchool, activeRole, loading } = useSchool();
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  // Authenticated Application Routes (/app*)
  if (path.startsWith('/app')) {
    const routeConfig = (() => {
      if (path === '/app') {
        return {
          title: `${activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} Dashboard`,
          breadcrumbs: ['GradFlow', activeSchool?.name || 'Workspace', 'Dashboard'],
          roles: undefined,
          allowsWithoutSchool: false,
          prompt: null,
          render: () => {
            if (activeRole === 'admin') return <AdminDashboard onNavigate={navigate} />;
            if (activeRole === 'teacher') return <TeacherDashboard onNavigate={navigate} />;
            if (activeRole === 'student') return <StudentDashboard onNavigate={navigate} />;
            return <ParentDashboard onNavigate={navigate} />;
          },
        };
      }
      if (path === '/app/students') {
        return {
          title: 'Students & Enrolments',
          breadcrumbs: ['Workspace', 'Administration', 'Students'],
          roles: ['admin', 'teacher'] as const,
          allowsWithoutSchool: false,
          prompt: {
            sectionTitle: 'Student Roster & Guardian Privacy Vault',
            sectionDescription:
              'Enroll learners, filter by form or class, track attendance rates, and store guardian phone and email details in restricted private records.',
            capabilities: [
              'Search and filter enrolled learners by class or admission number.',
              'Update class assignments, attendance rates, and enrollment status.',
              'Isolate guardian contact details in admin-only private subcollections.',
            ],
          },
          render: () => <Students />,
        };
      }
      if (path === '/app/academics') {
        return {
          title: 'Classes, Subjects & Roles',
          breadcrumbs: ['Workspace', 'Administration', 'Structure'],
          roles: ['admin'] as const,
          allowsWithoutSchool: false,
          prompt: {
            sectionTitle: 'Academic Structure & Role Access Control',
            sectionDescription:
              'Define school classes, syllabus subject codes, and assign verified teacher, student, and parent memberships.',
            capabilities: [
              'Configure class forms, streams, class teachers, and capacities.',
              'Manage ZIMSEC or Cambridge subject codes by department and level.',
              'Assign verified user UIDs to Admin, Teacher, Student, or Parent roles.',
            ],
          },
          render: () => <AcademicsManager />,
        };
      }
      if (path === '/app/marks') {
        return {
          title: activeRole === 'student' || activeRole === 'parent' ? 'Published Results' : 'Mark Entry & Grading',
          breadcrumbs: ['Workspace', 'Academic Operations', 'Marks'],
          roles: undefined,
          allowsWithoutSchool: false,
          prompt: {
            sectionTitle: 'Automated Mark Entry & Grading Engine',
            sectionDescription:
              'Record coursework (30%) and examination (70%) scores, compute term grades automatically, draft teacher remarks, and lock published records.',
            capabilities: [
              'Automatic 30/70 ZIMSEC grade computation with absent (ABS) handling.',
              'Gemini AI-assisted constructive teacher comment drafts for review.',
              'Bulk mark publishing, CSV export, and immutable audit trail logging.',
            ],
          },
          render: () =>
            activeRole === 'student' || activeRole === 'parent' ? (
              <ReportPreview forcePublishedOnly />
            ) : (
              <ReportBuilder />
            ),
        };
      }
      if (path === '/app/reports') {
        return {
          title: 'Academic Reports & PDF Export',
          breadcrumbs: ['Workspace', 'Academic Operations', 'Reports'],
          roles: undefined,
          allowsWithoutSchool: false,
          prompt: {
            sectionTitle: 'Official Student Transcripts & PDF Export',
            sectionDescription:
              'Preview formatted term academic reports with school rule versioning, teacher commentary, print layout, and client-side PDF download.',
            capabilities: [
              'Live student transcript preview with weighted term averages.',
              'One-click PDF generation and print-ready official layout.',
              'Automatic filtering so students and parents only see published grades.',
            ],
          },
          render: () => <ReportPreview />,
        };
      }
      if (path === '/app/lessons') {
        return {
          title: 'Offline-First Lesson Planner',
          breadcrumbs: ['Workspace', 'Curriculum', 'Lesson Planner'],
          roles: ['admin', 'teacher'] as const,
          allowsWithoutSchool: false,
          prompt: {
            sectionTitle: 'Offline-First Schemes of Work & Lesson Plans',
            sectionDescription:
              'Author weekly schemes of work and lesson plans that persist locally in IndexedDB and synchronize cleanly with Firestore on reconnect.',
            capabilities: [
              'Edit and duplicate lesson plans with instant IndexedDB local storage.',
              'Automatic sync queue with version conflict protection on reconnect.',
              'Publish or revert plans between draft and shared faculty states.',
            ],
          },
          render: () => <LessonPlanner />,
        };
      }
      if (path === '/app/assessments') {
        return {
          title: 'Assessments & Question Bank',
          breadcrumbs: ['Workspace', 'Assessment Engine', 'Quizzes'],
          roles: ['admin', 'teacher', 'student'] as const,
          allowsWithoutSchool: false,
          prompt: {
            sectionTitle: 'Formative Quizzes & AI-Assisted Question Bank',
            sectionDescription:
              'Build syllabus-aligned MCQ and True/False banks, review AI-drafted questions before approval, and run server-graded student checkpoints.',
            capabilities: [
              'Teacher-reviewed AI question drafting locked behind approval flags.',
              'Authoritative server-side quiz grading with attempt limit enforcement.',
              'Performance charts and automatic < 50% review flags for teachers.',
            ],
          },
          render: () => <QuizWorkspace />,
        };
      }
      if (path === '/app/stem') {
        return {
          title: 'Virtual STEM Lab & Resource Library',
          breadcrumbs: ['Workspace', 'STEM Hub', 'Resources & Simulator'],
          roles: ['admin', 'teacher', 'student'] as const,
          allowsWithoutSchool: true,
          prompt: null,
          render: () => <StemHubWorkspace initialTab="library" />,
        };
      }
      if (path === '/app/discussions') {
        return {
          title: 'Tele-Teaching Q&A Discussions',
          breadcrumbs: ['Workspace', 'STEM Hub', 'Tele-Teaching'],
          roles: ['admin', 'teacher', 'student'] as const,
          allowsWithoutSchool: false,
          prompt: {
            sectionTitle: 'Asynchronous Tele-Teaching Q&A Forum',
            sectionDescription:
              'Host low-bandwidth subject discussions where students ask conceptual questions and teachers post structured explanations.',
            capabilities: [
              'Subject-tagged question threads accessible across low-data links.',
              'Teacher and peer replies synced to your school workspace.',
              'Seamless link with Virtual STEM study packets and simulations.',
            ],
          },
          render: () => <StemHubWorkspace initialTab="discussions" />,
        };
      }
      if (path === '/app/settings') {
        return {
          title: 'Account & School Settings',
          breadcrumbs: ['Workspace', 'Configuration', 'Settings'],
          roles: undefined,
          allowsWithoutSchool: true,
          prompt: null,
          render: () => <SchoolSettings />,
        };
      }
      return {
        title: 'Workspace',
        breadcrumbs: ['GradFlow', 'Workspace'],
        roles: undefined,
        allowsWithoutSchool: true,
        prompt: null,
        render: () => <NotFound onNavigate={navigate} />,
      };
    })();

    return (
      <ProtectedRoute
        allowedRoles={routeConfig.roles ? [...routeConfig.roles] : undefined}
        onNavigate={navigate}
      >
        <DashboardLayout
          currentPath={path}
          pageTitle={routeConfig.title}
          breadcrumbs={routeConfig.breadcrumbs}
          onNavigate={navigate}
        >
          {loading && !activeSchool && !routeConfig.allowsWithoutSchool ? (
            <LoadingSpinner label="Loading school workspace..." />
          ) : !activeSchool && !routeConfig.allowsWithoutSchool ? (
            routeConfig.prompt ? (
              <WorkspaceRequiredPrompt
                sectionTitle={routeConfig.prompt.sectionTitle}
                sectionDescription={routeConfig.prompt.sectionDescription}
                capabilities={routeConfig.prompt.capabilities}
                onNavigate={navigate}
              />
            ) : (
              <SchoolOnboarding />
            )
          ) : (
            routeConfig.render()
          )}
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  // Public Website & Auth Pages
  const renderPublic = () => {
    switch (path) {
      case '/':
        return <Home onNavigate={navigate} />;
      case '/features':
        return <Features onNavigate={navigate} />;
      case '/about':
        return <About onNavigate={navigate} />;
      case '/pricing':
        return <Pricing onNavigate={navigate} />;
      case '/contact':
        return <Contact />;
      case '/login':
        return <Login onNavigate={navigate} />;
      case '/register':
        return <Register onNavigate={navigate} />;
      case '/forgot-password':
        return <ForgotPassword onNavigate={navigate} />;
      default:
        return <NotFound onNavigate={navigate} />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar currentPath={path} isAuthenticated={Boolean(user)} onNavigate={navigate} />
      <main className="flex-1">{renderPublic()}</main>
      <Footer onNavigate={navigate} />
    </div>
  );
};
