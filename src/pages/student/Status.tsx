import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, FileText, CheckCircle, Clock, XCircle, Circle } from 'lucide-react';
import { format } from 'date-fns';

interface Application {
  id: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
  full_name: string;
  created_at: string;
  submitted_at: string | null;
  admin_remarks: string | null;
  courses: { name: string } | null;
}

interface StatusHistory {
  id: string;
  old_status: string | null;
  new_status: string;
  remarks: string | null;
  created_at: string;
}

const statusSteps = [
  { key: 'submitted', label: 'Submitted', icon: FileText },
  { key: 'under_review', label: 'Under Review', icon: Clock },
  { key: 'approved', label: 'Decision', icon: CheckCircle },
];

export default function StudentStatus() {
  const { user } = useAuth();
  const [application, setApplication] = useState<Application | null>(null);
  const [history, setHistory] = useState<StatusHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    const { data: appData } = await supabase
      .from('applications')
      .select('*, courses(name)')
      .eq('user_id', user!.id)
      .neq('status', 'draft')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (appData) {
      setApplication(appData);
      const { data: historyData } = await supabase
        .from('application_status_history')
        .select('*')
        .eq('application_id', appData.id)
        .order('created_at', { ascending: true });
      setHistory(historyData || []);
    }
    setLoading(false);
  };

  const getStepStatus = (stepKey: string) => {
    if (!application) return 'pending';
    const statusOrder = ['submitted', 'under_review', 'approved', 'rejected'];
    const currentIndex = statusOrder.indexOf(application.status);
    const stepIndex = statusOrder.indexOf(stepKey);

    if (application.status === 'rejected' && stepKey === 'approved') return 'rejected';
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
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

  if (!application) {
    return (
      <StudentLayout>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Application Status</h1>
          <Card className="academic-card">
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">You haven't submitted an application yet.</p>
              <Link to="/student/application">
                <Button>Start Application</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Application Status</h1>
          <p className="text-muted-foreground mt-1">Track your admission application progress</p>
        </div>

        {/* Current Status Card */}
        <Card className="academic-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Current Status</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{application.courses?.name}</p>
              </div>
              <StatusBadge status={application.status} className="text-sm px-3 py-1" />
            </div>
          </CardHeader>
          <CardContent>
            {/* Progress Steps */}
            <div className="flex items-center justify-between mb-8">
              {statusSteps.map((step, index) => {
                const status = getStepStatus(step.key);
                const isRejected = status === 'rejected';
                const isCompleted = status === 'completed';
                const isCurrent = status === 'current';

                return (
                  <div key={step.key} className="flex items-center flex-1">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                          isCompleted ? 'bg-success border-success text-success-foreground' :
                          isCurrent ? 'bg-primary border-primary text-primary-foreground' :
                          isRejected ? 'bg-destructive border-destructive text-destructive-foreground' :
                          'bg-muted border-border text-muted-foreground'
                        }`}
                      >
                        {isCompleted ? <CheckCircle className="h-5 w-5" /> :
                         isRejected ? <XCircle className="h-5 w-5" /> :
                         <step.icon className="h-5 w-5" />}
                      </div>
                      <span className="text-xs mt-2 text-center">{isRejected ? 'Rejected' : step.label}</span>
                    </div>
                    {index < statusSteps.length - 1 && (
                      <div className={`flex-1 h-1 mx-2 ${isCompleted ? 'bg-success' : 'bg-border'}`} />
                    )}
                  </div>
                );
              })}
            </div>

            {application.admin_remarks && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium mb-1">Admin Remarks:</p>
                <p className="text-sm text-muted-foreground">{application.admin_remarks}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status History */}
        {history.length > 0 && (
          <Card className="academic-card">
            <CardHeader>
              <CardTitle>Status History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {history.map((h) => (
                  <div key={h.id} className="flex gap-4 items-start">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        Status changed to <StatusBadge status={h.new_status as any} />
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(h.created_at), 'PPp')}
                      </p>
                      {h.remarks && <p className="text-sm text-muted-foreground mt-1">{h.remarks}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
}
