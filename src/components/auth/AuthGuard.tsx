import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: ReactNode;
  allowedRole?: 'admin' | 'student';
}

export function AuthGuard({ children, allowedRole }: AuthGuardProps) {
  const { user, loading, role, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // If a role is required and the user doesn't have it, redirect to their appropriate dashboard
  if (allowedRole && role !== allowedRole) {
    const targetPath = isAdmin ? '/admin/dashboard' : '/student/dashboard';
    return <Navigate to={targetPath} replace />;
  }

  return <>{children}</>;
}
