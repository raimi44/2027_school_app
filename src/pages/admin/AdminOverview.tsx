import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, UserSquare2, BookOpen, GraduationCap } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';

export default function AdminOverview() {
  const [stats, setStats] = useState({
    students: 0,
    staff: 0,
    subjects: 0,
    classes: 0
  });

  useEffect(() => {
    const unsubStudents = onSnapshot(collection(db, 'students'), (snap) => setStats(s => ({ ...s, students: snap.size })));
    const unsubStaff = onSnapshot(collection(db, 'staff'), (snap) => setStats(s => ({ ...s, staff: snap.size })));
    const unsubSubjects = onSnapshot(collection(db, 'subjects'), (snap) => setStats(s => ({ ...s, subjects: snap.size })));
    const unsubClasses = onSnapshot(collection(db, 'classes'), (snap) => setStats(s => ({ ...s, classes: snap.size })));
    
    return () => { unsubStudents(); unsubStaff(); unsubSubjects(); unsubClasses(); };
  }, []);

  const statConfig = [
    { title: 'Total Students', value: stats.students, icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Total Staff', value: stats.staff, icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
    { title: 'Total Subjects', value: stats.subjects, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50' },
    { title: 'Active Classes', value: stats.classes, icon: UserSquare2, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statConfig.map((stat) => (
          <Card key={stat.title} className="border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.title}</CardTitle>
              <div className={`${stat.bg} ${stat.color} p-2 rounded-lg transition-transform group-hover:scale-110`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight text-slate-900">{stat.value}</div>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold uppercase tracking-widest">Live database record</p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2">
               <h3 className="font-bold text-xs uppercase tracking-widest text-blue-400">Current Session</h3>
               <p className="text-2xl font-black">2023/2024</p>
               <p className="text-[10px] opacity-60">Academic year synchronization is active.</p>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed italic">
              "Providing excellence in education through structured data and secure accessibility."
            </p>
          </CardContent>
        </Card>
        
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="grid grid-cols-2 gap-3 text-xs font-bold uppercase tracking-widest">
               <div className="p-4 border rounded-lg hover:bg-slate-50 cursor-pointer transition-colors text-center">Export Results</div>
               <div className="p-4 border rounded-lg hover:bg-slate-50 cursor-pointer transition-colors text-center">Batch Upload</div>
               <div className="p-4 border rounded-lg hover:bg-slate-50 cursor-pointer transition-colors text-center">Archived Data</div>
               <div className="p-4 border rounded-lg hover:bg-slate-50 cursor-pointer transition-colors text-center">Settings</div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
