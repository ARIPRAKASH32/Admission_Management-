import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AuthGuard } from "@/components/auth/AuthGuard";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import AdminAuth from "./pages/AdminAuth";

// Student pages
import StudentDashboard from "./pages/student/Dashboard";
import StudentApplication from "./pages/student/Application";
import StudentStatus from "./pages/student/Status";
import StudentCourses from "./pages/student/Courses";
import StudentNotifications from "./pages/student/Notifications";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminApplications from "./pages/admin/Applications";
import AdminCourses from "./pages/admin/Courses";
import AdminDocuments from "./pages/admin/Documents";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin/auth" element={<AdminAuth />} />

            {/* Student Routes */}
            <Route path="/student/dashboard" element={<AuthGuard allowedRole="student"><StudentDashboard /></AuthGuard>} />
            <Route path="/student/application" element={<AuthGuard allowedRole="student"><StudentApplication /></AuthGuard>} />
            <Route path="/student/status" element={<AuthGuard allowedRole="student"><StudentStatus /></AuthGuard>} />
            <Route path="/student/courses" element={<AuthGuard allowedRole="student"><StudentCourses /></AuthGuard>} />
            <Route path="/student/notifications" element={<AuthGuard allowedRole="student"><StudentNotifications /></AuthGuard>} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<AuthGuard allowedRole="admin"><AdminDashboard /></AuthGuard>} />
            <Route path="/admin/applications" element={<AuthGuard allowedRole="admin"><AdminApplications /></AuthGuard>} />
            <Route path="/admin/courses" element={<AuthGuard allowedRole="admin"><AdminCourses /></AuthGuard>} />
            <Route path="/admin/documents" element={<AuthGuard allowedRole="admin"><AdminDocuments /></AuthGuard>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
