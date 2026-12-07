import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { ADMIN_ROLES } from '@/store/slices/authSlice';

/** Requires an admin token; otherwise redirects to /login and remembers where we were going. */
export function ProtectedRoute({ children }: { children?: ReactNode }) {
  const { token, role } = useAppSelector((s) => s.auth);
  const location = useLocation();
  if (!token || !role || !ADMIN_ROLES.includes(role)) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return children ? <>{children}</> : <Outlet />;
}

export function SuperAdminRoute({ children }: { children: ReactNode }) {
  const role = useAppSelector((s) => s.auth.role);
  if (role !== 'SUPER_ADMIN') return <Navigate to="/" replace />;
  return <>{children}</>;
}

/** Public auth pages bounce to the dashboard when already signed in. */
export function PublicOnlyRoute() {
  const token = useAppSelector((s) => s.auth.token);
  if (token) return <Navigate to="/" replace />;
  return <Outlet />;
}
