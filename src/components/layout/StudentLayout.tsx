import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  FileText, 
  ClipboardList, 
  BookOpen, 
  Bell 
} from 'lucide-react';

interface StudentLayoutProps {
  children: ReactNode;
}

const navItems = [
  { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/application', icon: FileText, label: 'Application' },
  { to: '/student/status', icon: ClipboardList, label: 'Status' },
  { to: '/student/courses', icon: BookOpen, label: 'Courses' },
  { to: '/student/notifications', icon: Bell, label: 'Notifications' },
];

export function StudentLayout({ children }: StudentLayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col bg-sidebar border-r border-sidebar-border min-h-[calc(100vh-4rem)]">
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-sidebar border-t border-sidebar-border z-50">
          <div className="flex justify-around py-2">
            {navItems.slice(0, 4).map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex flex-col items-center gap-1 px-3 py-1.5 rounded-md text-xs",
                    isActive
                      ? "text-sidebar-primary"
                      : "text-sidebar-foreground/70"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 p-6 pb-20 md:pb-6">
          <div className="max-w-6xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
