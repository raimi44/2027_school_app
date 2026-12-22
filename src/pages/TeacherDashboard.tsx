import { useState, useEffect } from 'react';
import React from 'react';
import Shell from '../components/layout/Shell';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  getDocs, 
  where, 
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { 
  Staff, 
  Subject, 
  Class, 
  Student, 
  Result, 
  Term 
} from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BookOpen, UserCheck, Save, ClipboardCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherDashboard() {
  const { profile, isAdmin, loading: authLoading } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<Record<string, Result>>({});
  
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<Term>('First');
  const [selectedSession] = useState<string>('2023_2024'); // Hardcoded for now
  
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Fetch all subjects and classes to match IDs from profile assignments
    const unsubSub = onSnapshot(query(collection(db, 'subjects')), (snap) => {
      setSubjects(snap.docs.map(d => ({ id: d.id, ...d.data() } as Subject)));
    });
    const unsubCls = onSnapshot(query(collection(db, 'classes')), (snap) => {
      setClasses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Class)));
    });
    return () => { unsubSub(); unsubCls(); };
  }, []);

  useEffect(() => {
    if (selectedClass) {
      const q = query(collection(db, 'students'), where('classId', '==', selectedClass));
      const unsub = onSnapshot(q, (snap) => {
        setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)));
      });
      return () => unsub();
    } else {
      setStudents([]);
    }
  }, [selectedClass]);

  useEffect(() => {
    if (selectedClass && selectedSubject && selectedTerm) {
      const q = query(
        collection(db, 'results'),
        where('classId', '==', selectedClass),
        where('subjectId', '==', selectedSubject),
        where('term', '==', selectedTerm),
        where('sessionId', '==', selectedSession)
      );
      
      const unsub = onSnapshot(q, (snap) => {
        const resMap: Record<string, Result> = {};
        snap.forEach(d => {
          const r = d.data() as Result;
          resMap[r.studentId] = { ...r, id: d.id };
        });
        setResults(resMap);
      }, (error) => {
        console.error("Results fetch error:", error);
        toast.error("Failed to load existing marks");
      });
      return () => unsub();
    }
  }, [selectedClass, selectedSubject, selectedTerm, selectedSession]);

  const handleScoreChange = (studentId: string, field: 'ca1' | 'ca2' | 'exam', value: string) => {
    const numValue = Math.min(Number(value) || 0, field === 'exam' ? 60 : 20);
    
    setResults(prev => {
      const current = prev[studentId] || {
        studentId,
        subjectId: selectedSubject,
        classId: selectedClass,
        term: selectedTerm,
        sessionId: selectedSession,
        ca1: 0,
        ca2: 0,
        exam: 0,
        total: 0,
        grade: 'F'
      };

      const updated = { ...current, [field]: numValue };
      updated.total = updated.ca1 + updated.ca2 + updated.exam;
      
      // Calculate Grade
      if (updated.total >= 70) updated.grade = 'A';
      else if (updated.total >= 60) updated.grade = 'B';
      else if (updated.total >= 50) updated.grade = 'C';
      else if (updated.total >= 45) updated.grade = 'D';
      else if (updated.total >= 40) updated.grade = 'E';
      else updated.grade = 'F';

      return { ...prev, [studentId]: updated };
    });
  };

  const handleSaveAll = async () => {
    if (!selectedClass || !selectedSubject) return;
    setSaving(true);
    try {
      const batch = writeBatch(db);
      Object.values(results).forEach((data: Result) => {
        const resId = `${selectedSession}_${selectedTerm}_${selectedClass}_${selectedSubject}_${data.studentId}`;
        const ref = doc(db, 'results', resId);
        batch.set(ref, {
          ...data,
          updatedAt: serverTimestamp(),
          teacherId: profile?.id
        }, { merge: true });
      });
      await batch.commit();
      toast.success('Results saved successfully');
    } catch (error) {
      toast.error('Failed to save results');
    } finally {
      setSaving(false);
    }
  };

  const teacherSubs = isAdmin ? subjects : subjects.filter(s => profile?.assignedSubjects?.includes(s.id));
  const teacherClasses = isAdmin ? classes : classes.filter(c => profile?.assignedSections?.includes(c.section));

  if (!authLoading && !profile && !isAdmin) {
    return (
      <Shell>
        <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mb-4">
            <ClipboardCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Profile Not Found</h2>
          <p className="text-slate-500 max-w-sm mt-2">
            We couldn't find your staff profile. Please contact the administrator.
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Teacher Grading Portal</h1>
          <p className="text-sm text-slate-500">Welcome back, <span className="font-semibold text-slate-900">{profile?.name}</span>. Enter student scores below.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm items-end">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Class</Label>
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger><SelectValue placeholder="Select Class" /></SelectTrigger>
              <SelectContent>
                {teacherClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Subject</Label>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
              <SelectContent>
                {teacherSubs.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.code})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Term</Label>
            <Select value={selectedTerm} onValueChange={(v: Term) => setSelectedTerm(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="First">First Term</SelectItem>
                <SelectItem value="Second">Second Term</SelectItem>
                <SelectItem value="Third">Third Term</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            className="bg-blue-600 hover:bg-blue-500 h-10 shadow-md"
            onClick={handleSaveAll}
            disabled={saving || !selectedClass || !selectedSubject}
          >
            <Save className="w-4 h-4 mr-2" /> {saving ? 'Saving...' : 'Save All Marks'}
          </Button>
        </div>

        {selectedClass && selectedSubject ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h2 className="font-bold flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-600" />
                Student List: {classes.find(c => c.id === selectedClass)?.name} - {subjects.find(s => s.id === selectedSubject)?.name}
              </h2>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Grading Scale: A (70+), B (60+), C (50+), D (45+), E (40+), F (&lt;40)</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">#</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead className="w-24">CA 1 (20)</TableHead>
                  <TableHead className="w-24">CA 2 (20)</TableHead>
                  <TableHead className="w-24">Exam (60)</TableHead>
                  <TableHead className="w-24 text-center">Total</TableHead>
                  <TableHead className="w-24 text-center">Grade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((stu, i) => {
                  const res = results[stu.id] || { ca1: 0, ca2: 0, exam: 0, total: 0, grade: 'F' };
                  return (
                    <TableRow key={stu.id} className="hover:bg-slate-50/50">
                      <TableCell className="text-center font-mono text-xs text-slate-400">{i+1}</TableCell>
                      <TableCell className="font-medium text-slate-700">{stu.name}</TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          max={20}
                          className="h-8 text-center bg-slate-50/50"
                          value={res.ca1 || ''}
                          onChange={e => handleScoreChange(stu.id, 'ca1', e.target.value)}
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          max={20}
                          className="h-8 text-center bg-slate-50/50"
                          value={res.ca2 || ''}
                          onChange={e => handleScoreChange(stu.id, 'ca2', e.target.value)}
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          max={60}
                          className="h-8 text-center bg-blue-50/30 border-blue-100"
                          value={res.exam || ''}
                          onChange={e => handleScoreChange(stu.id, 'exam', e.target.value)}
                        />
                      </TableCell>
                      <TableCell className="text-center font-bold text-slate-900">{res.total}</TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-block w-8 py-0.5 rounded text-[10px] font-black ${
                          res.grade === 'A' ? 'bg-green-100 text-green-700' :
                          res.grade === 'F' ? 'bg-red-100 text-red-700' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {res.grade}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <Card className="border-dashed border-2 py-20 text-center">
             <CardContent className="space-y-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <ClipboardCheck className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900">
                    {teacherClasses.length === 0 || teacherSubs.length === 0 
                      ? 'No Assignments Found' 
                      : 'No Selection Made'}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {teacherClasses.length === 0 || teacherSubs.length === 0
                      ? 'Ensure you have been assigned subjects and classes in the staff registry.'
                      : 'Choose a class and subject from the filters above to start grading.'}
                  </p>
                  {isAdmin && (teacherClasses.length === 0 || teacherSubs.length === 0) && (
                    <p className="text-[10px] text-blue-600 font-bold uppercase mt-2">
                      Admin: Please add classes and subjects in the Academic Setup.
                    </p>
                  )}
                </div>
             </CardContent>
          </Card>
        )}
      </div>
    </Shell>
  );
}
