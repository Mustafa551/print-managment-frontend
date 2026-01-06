import { useState } from 'react';
import { usePrinting } from '@/contexts/PrintingContext';
import { DEPARTMENTS } from '@/types/printing';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, IdCard, Building2, Mail, Phone, ArrowRight, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { studentApi, ApiError } from '@/lib/api';

export const StudentDetailsStep = () => {
  const { studentDetails, setStudentDetails, nextStep } = usePrinting();
  const { toast } = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingExisting, setIsCheckingExisting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!studentDetails.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!studentDetails.studentId.trim()) {
      newErrors.studentId = 'Student ID is required';
    }
    if (!studentDetails.department) {
      newErrors.department = 'Department is required';
    }
    if (!studentDetails.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentDetails.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!studentDetails.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(studentDetails.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast({
        title: 'Please fix the errors',
        description: 'All fields are required to proceed.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // First, try to get existing student
      try {
        const existingStudent = await studentApi.getById(studentDetails.studentId);
        if (existingStudent.success && existingStudent.data) {
          // Student exists, auto-fill the form with existing data
          const student = existingStudent.data;
          setStudentDetails({
            name: student.name,
            studentId: student.studentId,
            department: student.department,
            email: student.email,
            phone: student.phone,
          });
          
          toast({
            title: 'Student found!',
            description: 'Your details have been loaded from our records.',
          });
          
          nextStep();
          return;
        }
      } catch (error) {
        // Student doesn't exist, continue with creation
        if (error instanceof ApiError && error.status !== 404) {
          throw error;
        }
      }

      // Create new student
      const response = await studentApi.create(studentDetails);
      
      if (response.success) {
        toast({
          title: 'Student registered successfully!',
          description: 'Your details have been saved. You can proceed with your print order.',
        });
        nextStep();
      }
    } catch (error) {
      console.error('Error handling student details:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 409) {
          toast({
            title: 'Student ID already exists',
            description: 'This student ID is already registered. Please check your ID or contact support.',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Error',
            description: error.message,
            variant: 'destructive',
          });
        }
      } else {
        toast({
          title: 'Connection Error',
          description: 'Unable to connect to the server. Please check your internet connection and try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleStudentIdBlur = async () => {
    if (!studentDetails.studentId.trim()) return;
    
    setIsCheckingExisting(true);
    
    try {
      const response = await studentApi.getById(studentDetails.studentId);
      if (response.success && response.data) {
        const student = response.data;
        
        // Auto-fill form with existing student data
        setStudentDetails({
          name: student.name,
          studentId: student.studentId,
          department: student.department,
          email: student.email,
          phone: student.phone,
        });
        
        toast({
          title: 'Student found!',
          description: 'Your details have been loaded from our records.',
        });
      }
    } catch (error) {
      // Silently handle - student doesn't exist, which is fine
      if (error instanceof ApiError && error.status !== 404) {
        console.error('Error checking existing student:', error);
      }
    } finally {
      setIsCheckingExisting(false);
    }
  };

  const updateField = (field: keyof typeof studentDetails, value: string) => {
    setStudentDetails({ ...studentDetails, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  return (
    <div className="animate-fade-in">
      <Card className="max-w-2xl mx-auto shadow-soft">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold text-foreground">Student Details</CardTitle>
          <CardDescription>Please enter your information to proceed with the print order</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Full Name
              </Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                value={studentDetails.name}
                onChange={(e) => updateField('name', e.target.value)}
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentId" className="flex items-center gap-2">
                <IdCard className="w-4 h-4 text-primary" />
                Student ID
                {isCheckingExisting && <Loader2 className="w-3 h-3 animate-spin" />}
              </Label>
              <Input
                id="studentId"
                placeholder="e.g., STU2024001"
                value={studentDetails.studentId}
                onChange={(e) => updateField('studentId', e.target.value)}
                onBlur={handleStudentIdBlur}
                className={errors.studentId ? 'border-destructive' : ''}
              />
              {errors.studentId && <p className="text-xs text-destructive">{errors.studentId}</p>}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="department" className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                Department
              </Label>
              <Select
                value={studentDetails.department}
                onValueChange={(value) => updateField('department', value)}
              >
                <SelectTrigger className={errors.department ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select your department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.department && <p className="text-xs text-destructive">{errors.department}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="student@university.edu"
                value={studentDetails.email}
                onChange={(e) => updateField('email', e.target.value)}
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                Phone Number
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="10-digit mobile number"
                value={studentDetails.phone}
                onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                className={errors.phone ? 'border-destructive' : ''}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button 
              onClick={handleSubmit} 
              size="lg" 
              className="gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
