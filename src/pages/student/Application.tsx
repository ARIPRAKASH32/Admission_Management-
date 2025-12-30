import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, Save, Send } from 'lucide-react';

interface Course {
  id: string;
  name: string;
}

const COMMUNITIES = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'ST', 'SCA', 'Others'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const BOARDS = ['TN State Board', 'CBSE', 'ICSE', 'Others'];
const MEDIUMS = ['English', 'Tamil', 'Others'];
const REFERRAL_TYPES = ['Direct', 'Faculty', 'Student', 'Consultant', 'Others'];
const QUOTAS = ['Management (MQ)', 'Government (GQ)'];

export default function StudentApplication() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    // Personal Information
    full_name: '',
    email: '',
    phone: '',
    student_mobile: '',
    date_of_birth: '',
    age: '',
    gender: '',
    blood_group: '',
    aadhar_number: '',
    community: '',
    
    // Parent/Guardian Details
    father_name: '',
    father_mobile: '',
    mother_name: '',
    mother_mobile: '',
    parent_occupation: '',
    
    // Address
    address: '',
    city: '',
    state: '',
    pincode: '',
    
    // Course & Admission
    course_id: '',
    quota: '',
    referral_type: '',
    referral_details: '',
    
    // Academic Details - 10th
    tenth_percentage: '',
    tenth_board: '',
    tenth_year: '',
    
    // Academic Details - 12th
    twelfth_percentage: '',
    twelfth_board: '',
    twelfth_year: '',
    twelfth_school_name: '',
    hsc_registration_number: '',
    medium_of_study: '',
    eligibility_certificate: false,
    
    // Subject Marks
    physics_marks: '',
    chemistry_marks: '',
    maths_marks: '',
    biology_marks: '',
    computer_marks: '',
    cutoff_marks: '',
    
    // Previous Education
    previous_institution: '',
    first_graduate: false,
    
    // Facilities
    requires_hostel: false,
    requires_bus: false,
    bus_pickup_place: '',
  });

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const [coursesRes, appRes, profileRes] = await Promise.all([
      supabase.from('courses').select('id, name').eq('is_active', true),
      supabase.from('applications').select('*').eq('user_id', user!.id).eq('status', 'draft').maybeSingle(),
      supabase.from('profiles').select('*').eq('user_id', user!.id).maybeSingle(),
    ]);

    if (coursesRes.data) setCourses(coursesRes.data);

    if (appRes.data) {
      setApplicationId(appRes.data.id);
      setFormData({
        full_name: appRes.data.full_name || '',
        email: appRes.data.email || '',
        phone: appRes.data.phone || '',
        student_mobile: appRes.data.student_mobile || '',
        date_of_birth: appRes.data.date_of_birth || '',
        age: appRes.data.age?.toString() || '',
        gender: appRes.data.gender || '',
        blood_group: appRes.data.blood_group || '',
        aadhar_number: appRes.data.aadhar_number || '',
        community: appRes.data.community || '',
        father_name: appRes.data.father_name || '',
        father_mobile: appRes.data.father_mobile || '',
        mother_name: appRes.data.mother_name || '',
        mother_mobile: appRes.data.mother_mobile || '',
        parent_occupation: appRes.data.parent_occupation || '',
        address: appRes.data.address || '',
        city: appRes.data.city || '',
        state: appRes.data.state || '',
        pincode: appRes.data.pincode || '',
        course_id: appRes.data.course_id || '',
        quota: appRes.data.quota || '',
        referral_type: appRes.data.referral_type || '',
        referral_details: appRes.data.referral_details || '',
        tenth_percentage: appRes.data.tenth_percentage?.toString() || '',
        tenth_board: appRes.data.tenth_board || '',
        tenth_year: appRes.data.tenth_year?.toString() || '',
        twelfth_percentage: appRes.data.twelfth_percentage?.toString() || '',
        twelfth_board: appRes.data.twelfth_board || '',
        twelfth_year: appRes.data.twelfth_year?.toString() || '',
        twelfth_school_name: appRes.data.twelfth_school_name || '',
        hsc_registration_number: appRes.data.hsc_registration_number || '',
        medium_of_study: appRes.data.medium_of_study || '',
        eligibility_certificate: appRes.data.eligibility_certificate || false,
        physics_marks: appRes.data.physics_marks?.toString() || '',
        chemistry_marks: appRes.data.chemistry_marks?.toString() || '',
        maths_marks: appRes.data.maths_marks?.toString() || '',
        biology_marks: appRes.data.biology_marks?.toString() || '',
        computer_marks: appRes.data.computer_marks?.toString() || '',
        cutoff_marks: appRes.data.cutoff_marks?.toString() || '',
        previous_institution: appRes.data.previous_institution || '',
        first_graduate: appRes.data.first_graduate || false,
        requires_hostel: appRes.data.requires_hostel || false,
        requires_bus: appRes.data.requires_bus || false,
        bus_pickup_place: appRes.data.bus_pickup_place || '',
      });
    } else if (profileRes.data) {
      setFormData((prev) => ({
        ...prev,
        full_name: profileRes.data.full_name || '',
        email: profileRes.data.email || user!.email || '',
        phone: profileRes.data.phone || '',
      }));
    } else {
      setFormData((prev) => ({ ...prev, email: user!.email || '' }));
    }

    setLoading(false);
  };

  const handleChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveApplication = async (submit = false) => {
    if (!formData.full_name || !formData.email) {
      toast({ title: 'Error', description: 'Please fill in required fields', variant: 'destructive' });
      return;
    }

    setSaving(true);
    const genderValue = formData.gender as 'male' | 'female' | 'other' | null;
    const payload = {
      user_id: user!.id,
      full_name: formData.full_name,
      email: formData.email,
      phone: formData.phone || null,
      student_mobile: formData.student_mobile || null,
      date_of_birth: formData.date_of_birth || null,
      age: formData.age ? parseInt(formData.age) : null,
      gender: genderValue || null,
      blood_group: formData.blood_group || null,
      aadhar_number: formData.aadhar_number || null,
      community: formData.community || null,
      father_name: formData.father_name || null,
      father_mobile: formData.father_mobile || null,
      mother_name: formData.mother_name || null,
      mother_mobile: formData.mother_mobile || null,
      parent_occupation: formData.parent_occupation || null,
      address: formData.address || null,
      city: formData.city || null,
      state: formData.state || null,
      pincode: formData.pincode || null,
      course_id: formData.course_id || null,
      quota: formData.quota || null,
      referral_type: formData.referral_type || null,
      referral_details: formData.referral_details || null,
      tenth_percentage: formData.tenth_percentage ? parseFloat(formData.tenth_percentage) : null,
      tenth_board: formData.tenth_board || null,
      tenth_year: formData.tenth_year ? parseInt(formData.tenth_year) : null,
      twelfth_percentage: formData.twelfth_percentage ? parseFloat(formData.twelfth_percentage) : null,
      twelfth_board: formData.twelfth_board || null,
      twelfth_year: formData.twelfth_year ? parseInt(formData.twelfth_year) : null,
      twelfth_school_name: formData.twelfth_school_name || null,
      hsc_registration_number: formData.hsc_registration_number || null,
      medium_of_study: formData.medium_of_study || null,
      eligibility_certificate: formData.eligibility_certificate,
      physics_marks: formData.physics_marks ? parseFloat(formData.physics_marks) : null,
      chemistry_marks: formData.chemistry_marks ? parseFloat(formData.chemistry_marks) : null,
      maths_marks: formData.maths_marks ? parseFloat(formData.maths_marks) : null,
      biology_marks: formData.biology_marks ? parseFloat(formData.biology_marks) : null,
      computer_marks: formData.computer_marks ? parseFloat(formData.computer_marks) : null,
      cutoff_marks: formData.cutoff_marks ? parseFloat(formData.cutoff_marks) : null,
      previous_institution: formData.previous_institution || null,
      first_graduate: formData.first_graduate,
      requires_hostel: formData.requires_hostel,
      requires_bus: formData.requires_bus,
      bus_pickup_place: formData.bus_pickup_place || null,
      status: (submit ? 'submitted' : 'draft') as 'submitted' | 'draft',
      submitted_at: submit ? new Date().toISOString() : null,
    };

    let error;
    if (applicationId) {
      const res = await supabase.from('applications').update(payload).eq('id', applicationId);
      error = res.error;
    } else {
      const res = await supabase.from('applications').insert(payload).select().single();
      error = res.error;
      if (res.data) setApplicationId(res.data.id);
    }

    setSaving(false);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: submit ? 'Application Submitted!' : 'Draft Saved', description: submit ? 'Your application has been submitted for review.' : 'Your progress has been saved.' });
      if (submit) navigate('/student/status');
    }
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
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold">Admission Seeking Form</h1>
          <p className="text-muted-foreground mt-1">Sri Shanmugha Educational Institutions - Fill in your details to apply for admission</p>
        </div>

        {/* Referral Information */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Referral Information</CardTitle>
            <CardDescription>How did you learn about us?</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Referral Type</Label>
              <Select value={formData.referral_type} onValueChange={(v) => handleChange('referral_type', v)}>
                <SelectTrigger><SelectValue placeholder="Select referral type" /></SelectTrigger>
                <SelectContent>
                  {REFERRAL_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formData.referral_type && formData.referral_type !== 'Direct' && (
              <div className="space-y-2">
                <Label>Referral Details</Label>
                <Input 
                  value={formData.referral_details} 
                  onChange={(e) => handleChange('referral_details', e.target.value)} 
                  placeholder="Specify name/details"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Course Selection */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Course Selection</CardTitle>
            <CardDescription>Choose the program you wish to apply for</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Select Course *</Label>
              <Select value={formData.course_id} onValueChange={(v) => handleChange('course_id', v)}>
                <SelectTrigger><SelectValue placeholder="Choose a course" /></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quota</Label>
              <Select value={formData.quota} onValueChange={(v) => handleChange('quota', v)}>
                <SelectTrigger><SelectValue placeholder="Select quota" /></SelectTrigger>
                <SelectContent>
                  {QUOTAS.map((q) => (
                    <SelectItem key={q} value={q}>{q}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Personal Information</CardTitle>
            <CardDescription>Your basic personal details</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2 md:col-span-2 lg:col-span-1">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input id="full_name" value={formData.full_name} onChange={(e) => handleChange('full_name', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="student_mobile">Student Mobile (+91)</Label>
              <Input id="student_mobile" value={formData.student_mobile} onChange={(e) => handleChange('student_mobile', e.target.value)} placeholder="+91" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Input id="dob" type="date" value={formData.date_of_birth} onChange={(e) => handleChange('date_of_birth', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" value={formData.age} onChange={(e) => handleChange('age', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <Select value={formData.gender} onValueChange={(v) => handleChange('gender', v)}>
                <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Blood Group</Label>
              <Select value={formData.blood_group} onValueChange={(v) => handleChange('blood_group', v)}>
                <SelectTrigger><SelectValue placeholder="Select blood group" /></SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map((bg) => (
                    <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="aadhar">Aadhaar Number</Label>
              <Input id="aadhar" value={formData.aadhar_number} onChange={(e) => handleChange('aadhar_number', e.target.value)} placeholder="XXXX XXXX XXXX" />
            </div>
            <div className="space-y-2">
              <Label>Community</Label>
              <Select value={formData.community} onValueChange={(v) => handleChange('community', v)}>
                <SelectTrigger><SelectValue placeholder="Select community" /></SelectTrigger>
                <SelectContent>
                  {COMMUNITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Parent/Guardian Details */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Parent / Guardian Details</CardTitle>
            <CardDescription>Contact information of parents or guardians</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="father_name">Father's Name</Label>
              <Input id="father_name" value={formData.father_name} onChange={(e) => handleChange('father_name', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="father_mobile">Father's Mobile</Label>
              <Input id="father_mobile" value={formData.father_mobile} onChange={(e) => handleChange('father_mobile', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mother_name">Mother's Name</Label>
              <Input id="mother_name" value={formData.mother_name} onChange={(e) => handleChange('mother_name', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mother_mobile">Mother's Mobile</Label>
              <Input id="mother_mobile" value={formData.mother_mobile} onChange={(e) => handleChange('mother_mobile', e.target.value)} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="parent_occupation">Parent's Occupation</Label>
              <Input id="parent_occupation" value={formData.parent_occupation} onChange={(e) => handleChange('parent_occupation', e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Permanent Address</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Full Address</Label>
              <Textarea id="address" value={formData.address} onChange={(e) => handleChange('address', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={formData.city} onChange={(e) => handleChange('city', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={formData.state} onChange={(e) => handleChange('state', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode</Label>
              <Input id="pincode" value={formData.pincode} onChange={(e) => handleChange('pincode', e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {/* Academic Details - 10th */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Class 10th (SSLC) Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Percentage / CGPA</Label>
              <Input type="number" step="0.01" value={formData.tenth_percentage} onChange={(e) => handleChange('tenth_percentage', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Board</Label>
              <Select value={formData.tenth_board} onValueChange={(v) => handleChange('tenth_board', v)}>
                <SelectTrigger><SelectValue placeholder="Select board" /></SelectTrigger>
                <SelectContent>
                  {BOARDS.map((b) => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Year of Passing</Label>
              <Input type="number" value={formData.tenth_year} onChange={(e) => handleChange('tenth_year', e.target.value)} placeholder="YYYY" />
            </div>
          </CardContent>
        </Card>

        {/* Academic Details - 12th */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Class 12th (HSC) Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Percentage / CGPA</Label>
                <Input type="number" step="0.01" value={formData.twelfth_percentage} onChange={(e) => handleChange('twelfth_percentage', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Board</Label>
                <Select value={formData.twelfth_board} onValueChange={(v) => handleChange('twelfth_board', v)}>
                  <SelectTrigger><SelectValue placeholder="Select board" /></SelectTrigger>
                  <SelectContent>
                    {BOARDS.map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Year of Passing</Label>
                <Input type="number" value={formData.twelfth_year} onChange={(e) => handleChange('twelfth_year', e.target.value)} placeholder="YYYY" />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>HSC Registration Number</Label>
                <Input value={formData.hsc_registration_number} onChange={(e) => handleChange('hsc_registration_number', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Medium of Study in +2</Label>
                <Select value={formData.medium_of_study} onValueChange={(v) => handleChange('medium_of_study', v)}>
                  <SelectTrigger><SelectValue placeholder="Select medium" /></SelectTrigger>
                  <SelectContent>
                    {MEDIUMS.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Name of School Studied in 12th</Label>
              <Input value={formData.twelfth_school_name} onChange={(e) => handleChange('twelfth_school_name', e.target.value)} />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="eligibility"
                checked={formData.eligibility_certificate}
                onCheckedChange={(checked) => handleChange('eligibility_certificate', checked === true)}
              />
              <Label htmlFor="eligibility" className="text-sm font-normal">Eligibility Certificate Available</Label>
            </div>
          </CardContent>
        </Card>

        {/* Subject-wise Marks */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Mark Details of Higher Secondary</CardTitle>
            <CardDescription>Enter your subject-wise marks (out of 100)</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            <div className="space-y-2">
              <Label>Physics</Label>
              <Input type="number" value={formData.physics_marks} onChange={(e) => handleChange('physics_marks', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Chemistry</Label>
              <Input type="number" value={formData.chemistry_marks} onChange={(e) => handleChange('chemistry_marks', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Maths</Label>
              <Input type="number" value={formData.maths_marks} onChange={(e) => handleChange('maths_marks', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Biology</Label>
              <Input type="number" value={formData.biology_marks} onChange={(e) => handleChange('biology_marks', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Computer</Label>
              <Input type="number" value={formData.computer_marks} onChange={(e) => handleChange('computer_marks', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Cut-off Marks</Label>
              <Input type="number" step="0.01" value={formData.cutoff_marks} onChange={(e) => handleChange('cutoff_marks', e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {/* Previous Institution */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Previous Institution (if any)</Label>
              <Input value={formData.previous_institution} onChange={(e) => handleChange('previous_institution', e.target.value)} placeholder="Degree / Diploma institution name" />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="first_graduate"
                checked={formData.first_graduate}
                onCheckedChange={(checked) => handleChange('first_graduate', checked === true)}
              />
              <Label htmlFor="first_graduate" className="text-sm font-normal">First Graduate in Family</Label>
            </div>
          </CardContent>
        </Card>

        {/* Facilities Required */}
        <Card className="form-section">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Facilities Required</CardTitle>
            <CardDescription>Select if you require hostel or bus facilities</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="hostel"
                checked={formData.requires_hostel}
                onCheckedChange={(checked) => handleChange('requires_hostel', checked === true)}
              />
              <Label htmlFor="hostel" className="text-sm font-normal">Require Hostel Accommodation</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="bus"
                checked={formData.requires_bus}
                onCheckedChange={(checked) => handleChange('requires_bus', checked === true)}
              />
              <Label htmlFor="bus" className="text-sm font-normal">Require Bus Facility</Label>
            </div>
            {formData.requires_bus && (
              <div className="space-y-2 ml-6">
                <Label htmlFor="bus_place">Bus Pickup Place</Label>
                <Input id="bus_place" value={formData.bus_pickup_place} onChange={(e) => handleChange('bus_pickup_place', e.target.value)} />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Declaration */}
        <Card className="form-section bg-muted/50">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              <strong>Declaration:</strong> I understand and acknowledge that fees once paid will not be refunded under any circumstances. 
              I duly confirm the above said information is correct and I agree to the terms and conditions of Sri Shanmugha Educational Institutions.
            </p>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3 justify-end pb-8">
          <Button variant="outline" onClick={() => saveApplication(false)} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Save Draft
          </Button>
          <Button onClick={() => saveApplication(true)} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
            Submit Application
          </Button>
        </div>
      </div>
    </StudentLayout>
  );
}
