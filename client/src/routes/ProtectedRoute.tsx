import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, getRoleHomePath } from '../features/authentication/AuthContext.tsx';
import { AppShell } from '../components/layout/AppShell.tsx';
import type { UserRole } from '../types/api.ts';

const FullPageLoader: React.FC = () => (
  <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#E5E7EB] border-t-[#0F766E]" />
  </div>
);

export const ProtectedRoute: React.FC<{ allowedRoles?: UserRole[] }> = ({
  allowedRoles,
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
};

export const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <>{children}</>;
};
