import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Plus, Pencil, Trash2 } from 'lucide-react';

interface Department {
  id: string;
  name: string;
}

interface Course {
  id: string;
  name: string;
  description: string;
  duration: string;
  eligibility_criteria: string;
  intake_capacity: number;
  fees: number;
  is_active: boolean;
  department_id: string | null;
  departments: { name: string } | null;
}

const emptyCourse = {
  name: '',
  description: '',
  duration: '',
  eligibility_criteria: '',
  intake_capacity: 0,
  fees: 0,
  is_active: true,
  department_id: '',
};

export default function AdminCourses() {
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [formData, setFormData] = useState(emptyCourse);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [coursesRes, deptsRes] = await Promise.all([
      supabase.from('courses').select('*, departments(name)').order('name'),
      supabase.from('departments').select('*').order('name'),
    ]);
    setCourses(coursesRes.data || []);
    setDepartments(deptsRes.data || []);
    setLoading(false);
  };

  const openDialog = (course?: Course) => {
    if (course) {
      setEditing(course);
      setFormData({
        name: course.name,
        description: course.description || '',
        duration: course.duration || '',
        eligibility_criteria: course.eligibility_criteria || '',
        intake_capacity: course.intake_capacity || 0,
        fees: course.fees || 0,
        is_active: course.is_active,
        department_id: course.department_id || '',
      });
    } else {
      setEditing(null);
      setFormData(emptyCourse);
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast({ title: 'Error', description: 'Course name is required', variant: 'destructive' });
      return;
    }
    setSaving(true);

    const payload = {
      name: formData.name,
      description: formData.description || null,
      duration: formData.duration || null,
      eligibility_criteria: formData.eligibility_criteria || null,
      intake_capacity: formData.intake_capacity,
      fees: formData.fees,
      is_active: formData.is_active,
      department_id: formData.department_id || null,
    };

    let error;
    if (editing) {
      const res = await supabase.from('courses').update(payload).eq('id', editing.id);
      error = res.error;
    } else {
      const res = await supabase.from('courses').insert(payload);
      error = res.error;
    }

    setSaving(false);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: `Course ${editing ? 'updated' : 'created'} successfully` });
      setDialogOpen(false);
      fetchData();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Deleted', description: 'Course has been deleted' });
      setCourses((prev) => prev.filter((c) => c.id !== id));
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Manage Courses</h1>
            <p className="text-muted-foreground mt-1">Add, edit, or remove courses</p>
          </div>
          <Button onClick={() => openDialog()}>
            <Plus className="h-4 w-4 mr-2" /> Add Course
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card key={course.id} className={`academic-card ${!course.is_active ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{course.name}</CardTitle>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openDialog(course)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => handleDelete(course.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p className="text-muted-foreground">{course.departments?.name || 'No department'}</p>
                <p>Duration: {course.duration || '-'}</p>
                <p>Capacity: {course.intake_capacity}</p>
                <p>Fees: ₹{course.fees?.toLocaleString()}</p>
                {!course.is_active && <p className="text-destructive font-medium">Inactive</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Course Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Course' : 'Add New Course'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>Course Name *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={formData.department_id} onValueChange={(v) => setFormData({ ...formData, department_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} placeholder="e.g., 4 Years" />
              </div>
              <div className="space-y-2">
                <Label>Intake Capacity</Label>
                <Input type="number" value={formData.intake_capacity} onChange={(e) => setFormData({ ...formData, intake_capacity: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Fees (₹/year)</Label>
              <Input type="number" value={formData.fees} onChange={(e) => setFormData({ ...formData, fees: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>Eligibility Criteria</Label>
              <Textarea value={formData.eligibility_criteria} onChange={(e) => setFormData({ ...formData, eligibility_criteria: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_active" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} />
              <Label htmlFor="is_active">Course is active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
