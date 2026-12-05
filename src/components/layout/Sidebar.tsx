import React from 'react';
import {
  Atom,
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { UserRole } from '../../types/gradflow';
import { BrandLogo } from '../common/BrandLogo';
import { PWAInstallButton } from '../common/PWAInstallButton';

export interface NavItem {
  path: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  roles: UserRole[];
}

export const APP_NAV_ITEMS: NavItem[] = [
  { path: '/app', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/app/students', label: 'Students', icon: Users, roles: ['admin', 'teacher'] },
  { path: '/app/academics', label: 'Classes & Subjects', icon: GraduationCap, roles: ['admin'] },
  { path: '/app/marks', label: 'Results & Marks', icon: FileSpreadsheet, roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/app/reports', label: 'Reports & PDF', icon: FileText, roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/app/lessons', label: 'Lesson Planner', icon: BookOpen, roles: ['admin', 'teacher'] },
  { path: '/app/assessments', label: 'Assessments', icon: ClipboardCheck, roles: ['admin', 'teacher', 'student'] },
  { path: '/app/stem', label: 'STEM Hub', icon: Atom, roles: ['admin', 'teacher', 'student'] },
  { path: '/app/discussions', label: 'Tele-Teaching', icon: MessageSquare, roles: ['admin', 'teacher', 'student'] },
  { path: '/app/settings', label: 'Settings', icon: Settings, roles: ['admin', 'teacher', 'student', 'parent'] },
];

interface SidebarProps {
  currentPath: string;
  role: UserRole;
  schoolName: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (path: string) => void;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  role,
  schoolName,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onSignOut,
}) => {
  const visibleItems = APP_NAV_ITEMS.filter((item) => item.roles.includes(role));

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#111111] text-white">
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-[#262626]">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="cursor-pointer"
          >
            <BrandLogo variant="dark" size="sm" />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-[#A3A3A3] hover:text-white cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-3.5 border-b border-[#262626]">
          <p className="text-xs text-[#A3A3A3]">Active School</p>
          <p className="mt-0.5 text-sm font-medium text-white truncate">{schoolName || 'No School Selected'}</p>
        </div>

        <nav className="p-3 space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  onNavigate(item.path);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#111111]'
                    : 'text-[#D4D4D4] hover:bg-[#262626] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#262626] space-y-2.5">
        <div className="flex items-center justify-between">
          <PWAInstallButton compact />
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#D4D4D4] hover:bg-[#262626] hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-[#262626] min-h-screen no-print">
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-[260px] h-full">{content}</div>
          <div className="flex-1 bg-black/50" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
};
