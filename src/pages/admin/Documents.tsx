import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, FileText, CheckCircle, XCircle, Eye } from 'lucide-react';

interface Document {
  id: string;
  document_type: string;
  file_name: string;
  file_path: string;
  verification_status: 'pending' | 'verified' | 'not_verified';
  verification_remarks: string | null;
  applications: {
    full_name: string;
    email: string;
  } | null;
}

export default function AdminDocuments() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [action, setAction] = useState<'verify' | 'reject' | null>(null);
  const [remarks, setRemarks] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    const { data } = await supabase
      .from('documents')
      .select('*, applications(full_name, email)')
      .order('created_at', { ascending: false });
    setDocuments(data || []);
    setLoading(false);
  };

  const handleAction = async () => {
    if (!selectedDoc || !action) return;
    setProcessing(true);

    const newStatus = action === 'verify' ? 'verified' : 'not_verified';
    const { error } = await supabase
      .from('documents')
      .update({ verification_status: newStatus, verification_remarks: remarks, verified_at: new Date().toISOString() })
      .eq('id', selectedDoc.id);

    setProcessing(false);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: `Document ${action === 'verify' ? 'verified' : 'rejected'}` });
      setDocuments((prev) =>
        prev.map((d) => (d.id === selectedDoc.id ? { ...d, verification_status: newStatus as any, verification_remarks: remarks } : d))
      );
      setSelectedDoc(null);
      setAction(null);
      setRemarks('');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-success text-success-foreground">Verified</Badge>;
      case 'not_verified':
        return <Badge variant="destructive">Not Verified</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Document Verification</h1>
          <p className="text-muted-foreground mt-1">Review and verify student documents</p>
        </div>

        {documents.length === 0 ? (
          <Card className="academic-card">
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No documents uploaded yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <Card key={doc.id} className="academic-card">
                <CardContent className="pt-6 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{doc.document_type}</p>
                      <p className="text-sm text-muted-foreground">{doc.file_name}</p>
                    </div>
                    {getStatusBadge(doc.verification_status)}
                  </div>
                  
                  <div className="text-sm">
                    <p className="font-medium">{doc.applications?.full_name}</p>
                    <p className="text-muted-foreground">{doc.applications?.email}</p>
                  </div>

                  {doc.verification_remarks && (
                    <p className="text-sm text-muted-foreground italic">"{doc.verification_remarks}"</p>
                  )}

                  {doc.verification_status === 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1" onClick={() => { setSelectedDoc(doc); setAction('verify'); }}>
                        <CheckCircle className="h-4 w-4 mr-1" /> Verify
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 text-destructive" onClick={() => { setSelectedDoc(doc); setAction('reject'); }}>
                        <XCircle className="h-4 w-4 mr-1" /> Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Verification Dialog */}
      <Dialog open={!!action} onOpenChange={() => { setAction(null); setRemarks(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{action === 'verify' ? 'Verify' : 'Reject'} Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Document: <strong>{selectedDoc?.document_type}</strong> from <strong>{selectedDoc?.applications?.full_name}</strong>
            </p>
            <div className="space-y-2">
              <Label>Remarks (optional)</Label>
              <Textarea placeholder="Add verification notes..." value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAction(null); setRemarks(''); }}>Cancel</Button>
            <Button variant={action === 'verify' ? 'default' : 'destructive'} onClick={handleAction} disabled={processing}>
              {processing && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {action === 'verify' ? 'Verify' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
