import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { FileText, BookOpen, Bell, ArrowRight, Loader2 } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const [appRes, notifRes] = await Promise.all([
      supabase.from('applications').select('*, courses(name)').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('notifications').select('id', { count: 'exact' }).eq('user_id', user!.id).eq('is_read', false),
    ]);
    setApplication(appRes.data);
    setNotificationCount(notifRes.count || 0);
    setLoading(false);
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome Back</h1>
          <p className="text-muted-foreground mt-1">Manage your admission application</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="academic-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Application Status</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {application ? (
                <div>
                  <StatusBadge status={application.status} />
                  <p className="text-xs text-muted-foreground mt-2">{application.courses?.name || 'No course selected'}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No application yet</p>
              )}
            </CardContent>
          </Card>

          <Card className="academic-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Notifications</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{notificationCount}</div>
              <p className="text-xs text-muted-foreground">Unread messages</p>
            </CardContent>
          </Card>

          <Card className="academic-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Link to="/student/courses">
                <Button variant="outline" size="sm" className="gap-2">
                  Browse Courses <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card className="academic-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {!application ? (
              <Link to="/student/application">
                <Button className="gap-2">
                  <FileText className="h-4 w-4" /> Start Application
                </Button>
              </Link>
            ) : application.status === 'draft' ? (
              <Link to="/student/application">
                <Button className="gap-2">
                  <FileText className="h-4 w-4" /> Continue Application
                </Button>
              </Link>
            ) : (
              <Link to="/student/status">
                <Button variant="outline" className="gap-2">
                  View Status <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
