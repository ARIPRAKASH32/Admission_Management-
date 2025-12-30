import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { GraduationCap, UserCircle, Shield } from 'lucide-react';

const Index = () => {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      const targetPath = isAdmin ? '/admin/dashboard' : '/student/dashboard';
      navigate(targetPath, { replace: true });
    }
  }, [user, isAdmin, loading, navigate]);

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="academic-header">
        <div className="container mx-auto px-4 flex items-center gap-3">
          <GraduationCap className="h-8 w-8" />
          <div>
            <h1 className="text-xl font-bold">Academic Admissions</h1>
            <p className="text-xs text-primary-foreground/80">Online Portal</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center space-y-8 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground">
            Welcome to the Admissions Portal
          </h2>
          <p className="text-xl text-muted-foreground">
            Apply for courses, track your application status, and manage your admission process online.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/auth">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                <UserCircle className="h-5 w-5" />
                Student Portal
              </Button>
            </Link>
            <Link to="/admin/auth">
              <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                <Shield className="h-5 w-5" />
                Admin Portal
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
