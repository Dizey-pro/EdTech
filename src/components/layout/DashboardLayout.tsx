import React, { useState } from 'react';
import { Menu, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { UserRole } from '../../types/gradflow';
import { Sidebar } from './Sidebar';

interface DashboardLayoutProps {
  currentPath: string;
  pageTitle: string;
  breadcrumbs: string[];
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const ROLES: Array<{ value: UserRole; label: string }> = [
  { value: 'admin', label: 'Admin' },
  { value: 'teacher', label: 'Teacher' },
  { value: 'student', label: 'Student' },
  { value: 'parent', label: 'Parent' },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  currentPath,
  pageTitle,
  breadcrumbs,
  onNavigate,
  children,
}) => {
  const { user, profile, logout } = useAuth();
  const { activeSchool, activeRole, actualRole, setPreviewRole } = useSchool();
  const isOnline = useOnlineStatus();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await logout();
    onNavigate('/');
  };

  return (
    <div className="flex min-h-screen bg-[#F7F7F7] text-[#111111]">
      <Sidebar
        currentPath={currentPath}
        role={activeRole}
        schoolName={activeSchool?.name || 'Onboarding'}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onNavigate={onNavigate}
        onSignOut={handleSignOut}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-white px-4 py-3.5 sm:px-8 no-print">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-lg border border-[#E5E5E5] p-2 text-[#111111] cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="text-xs text-[#737373] truncate">{breadcrumbs.join(' / ')}</p>
                <h1 className="text-base font-semibold text-[#111111] truncate">{pageTitle}</h1>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {actualRole === 'admin' && activeSchool && (
                <div className="hidden md:flex items-center gap-1 rounded-lg bg-[#F7F7F7] p-1 border border-[#E5E5E5]">
                  {ROLES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => {
                        setPreviewRole(r.value);
                        onNavigate('/app');
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        activeRole === r.value
                          ? 'bg-[#111111] text-white'
                          : 'text-[#525252] hover:text-[#111111]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1.5 text-xs font-medium text-[#525252] whitespace-nowrap">
                {isOnline ? (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-[#111111]" />
                    <span>Online</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3.5 w-3.5 text-[#111111]" />
                    <span>Offline</span>
                  </>
                )}
              </div>

              <div className="hidden sm:block text-right">
                <p className="text-xs font-medium text-[#111111] truncate max-w-[160px]">
                  {profile?.displayName || user?.displayName || 'User'}
                </p>
                <p className="text-xs text-[#737373] capitalize">{activeRole} Portal</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
};
