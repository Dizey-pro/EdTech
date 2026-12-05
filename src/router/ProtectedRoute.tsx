import React from 'react';
import { LoadingSpinner } from '../components/common/Loading';
import { useAuth } from '../hooks/useAuth';
import { useSchool } from '../hooks/useSchool';
import { Login } from '../pages/auth/Login';
import { Unauthorized } from '../pages/auth/Unauthorized';
import type { UserRole } from '../types/gradflow';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  onNavigate,
  children,
}) => {
  const { user, authReady } = useAuth();
  const { activeRole } = useSchool();

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7F7]">
        <LoadingSpinner label="Verifying authentication..." />
      </div>
    );
  }

  if (!user) {
    return <Login onNavigate={onNavigate} />;
  }

  if (allowedRoles && !allowedRoles.includes(activeRole)) {
    return <Unauthorized onNavigate={onNavigate} />;
  }

  return <>{children}</>;
};
