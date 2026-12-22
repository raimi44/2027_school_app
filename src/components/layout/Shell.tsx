import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { LogOut, LayoutDashboard, Users, UserSquare2, BookOpen, Settings, GraduationCap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface ShellProps {
  children: React.ReactNode;
}

export default function Shell({ children }: ShellProps) {
  const { profile, isAdmin } = useAuth();
  const location = useLocation();

  const handleLogout = () => {
    signOut(auth);
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: isAdmin ? '/admin' : '/teacher', show: true },
    { label: 'Students', icon: UserSquare2, path: '/admin/students', show: isAdmin },
    { label: 'Result Entry', icon: BookOpen, path: '/teacher/results', show: true },
    { label: 'Subject Registry', icon: BookOpen, path: '/admin/subjects', show: isAdmin },
    { label: 'Staff Management', icon: Users, path: '/admin/staff', show: isAdmin },
    { label: 'Academic Setup', icon: Settings, path: '/admin/classes', show: isAdmin },
  ].filter(item => item.show);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 flex-shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/40">FR</div>
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">First Royal Int'l</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">School Management</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 py-4 overflow-y-auto">
          <div className="px-6 mb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Main Menu</div>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-6 py-3 transition-all duration-200 group",
                location.pathname === item.path 
                  ? "bg-blue-600/10 text-blue-400 border-r-2 border-blue-600" 
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon className={cn("w-4 h-4", location.pathname === item.path ? "text-blue-500" : "text-slate-400 group-hover:text-slate-200")} />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
          
          <div className="px-6 mt-6 mb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Academic Sections</div>
          {['Nursery', 'Primary', 'Junior Secondary', 'Senior Secondary'].map((section) => (
            <a key={section} href="#" className="flex items-center gap-3 px-6 py-2 text-sm text-slate-400 hover:text-white transition-colors">
              {section}
            </a>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800 bg-slate-950/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-xs font-bold ring-1 ring-slate-600">
              {profile?.name?.[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-white truncate">{profile?.name}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">{profile?.role}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start text-xs text-slate-500 hover:text-white hover:bg-red-500/10 h-8 p-0 px-2"
          >
            <LogOut className="w-3.5 h-3.5 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">Academic Year 2023/2024</span>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-600">
              {navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
            </span>
          </div>
          <div className="flex gap-3">
             <div className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold uppercase self-center">3rd Term Cumulative</div>
          </div>
        </header>

        {/* Content Section */}
        <section className="p-8 flex-1 overflow-auto bg-slate-50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </section>
      </main>
    </div>
  );
}
