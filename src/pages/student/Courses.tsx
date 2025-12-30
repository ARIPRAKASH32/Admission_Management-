import { useEffect, useState } from 'react';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, BookOpen, Users, Clock, IndianRupee } from 'lucide-react';

interface Course {
  id: string;
  name: string;
  description: string;
  duration: string;
  eligibility_criteria: string;
  intake_capacity: number;
  fees: number;
  departments: { name: string } | null;
}

export default function StudentCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*, departments(name)')
      .eq('is_active', true)
      .order('name');

    if (!error && data) {
      setCourses(data);
    }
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
          <h1 className="text-3xl font-bold">Available Courses</h1>
          <p className="text-muted-foreground mt-1">Browse our courses and find the right program for you</p>
        </div>

        {courses.length === 0 ? (
          <Card className="academic-card">
            <CardContent className="py-12 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No courses available at the moment.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id} className="academic-card hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{course.name}</CardTitle>
                      {course.departments && (
                        <Badge variant="secondary" className="mt-1">
                          {course.departments.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {course.description && (
                    <p className="text-sm text-muted-foreground">{course.description}</p>
                  )}
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{course.intake_capacity} seats</span>
                    </div>
                    <div className="flex items-center gap-2 col-span-2">
                      <IndianRupee className="h-4 w-4 text-muted-foreground" />
                      <span>₹{course.fees?.toLocaleString()} / year</span>
                    </div>
                  </div>

                  {course.eligibility_criteria && (
                    <div className="pt-3 border-t border-border">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Eligibility</p>
                      <p className="text-sm">{course.eligibility_criteria}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
