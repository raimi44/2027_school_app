import { useState, useEffect } from 'react';
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus2, Trash2, Search, GraduationCap, BookOpen } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Student, Class } from '@/types';
import { toast } from 'sonner';

export default function StudentManagement() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    classId: ''
  });

  useEffect(() => {
    const unsubStudents = onSnapshot(query(collection(db, 'students')), (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
      setLoading(false);
    });

    const unsubClasses = onSnapshot(query(collection(db, 'classes')), (snapshot) => {
      setClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Class)));
    });

    return () => {
      unsubStudents();
      unsubClasses();
    };
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.classId) return toast.error('Name and Class are required');
    try {
      const studentId = `STU_${Date.now()}`;
      const selectedClass = classes.find(c => c.id === formData.classId);
      
      await setDoc(doc(db, 'students', studentId), {
        name: formData.name,
        classId: formData.classId,
        section: selectedClass?.section || 'Secondary',
        rollNumber: '',
        createdAt: new Date().toISOString()
      });

      toast.success('Student registered');
      setIsAddOpen(false);
      setFormData({ name: '', classId: '' });
    } catch (error) {
      toast.error('Registration failed');
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Registry</h1>
          <p className="text-sm text-slate-500">Manage student records and class placements.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input 
              placeholder="Search students..." 
              className="pl-9 w-64 bg-slate-50 border-slate-200"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger render={<Button className="bg-blue-600 hover:bg-blue-500 shadow-md" />}>
              <UserPlus2 className="w-4 h-4 mr-2" /> Add Student
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Register New Student</DialogTitle></DialogHeader>
              <form onSubmit={handleAddStudent} className="space-y-4 py-4">
                <div className="space-y-1"><Label>Full Name</Label><Input placeholder="e.g. John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                <div className="space-y-1">
                  <Label>Assign to Class</Label>
                  <Select value={formData.classId} onValueChange={(v) => setFormData({...formData, classId: v})}>
                    <SelectTrigger><SelectValue placeholder="Select a class" /></SelectTrigger>
                    <SelectContent>
                      {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.section})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full bg-blue-600 mt-4">Complete Registration</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-12 text-center">ID</TableHead>
              <TableHead>Student Name</TableHead>
              <TableHead>Current Class</TableHead>
              <TableHead>Academic Section</TableHead>
              <TableHead className="text-right pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="h-48 text-center text-slate-400">Loading registry...</TableCell></TableRow>
            ) : filteredStudents.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-48 text-center text-slate-400 italic">No students registered yet.</TableCell></TableRow>
            ) : (
              filteredStudents.map((stu) => (
                <TableRow key={stu.id} className="group hover:bg-slate-50/50">
                  <TableCell className="text-center font-mono text-[10px] text-slate-400">{stu.id.slice(-6)}</TableCell>
                  <TableCell className="font-semibold text-slate-700">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      {stu.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{classes.find(c => c.id === stu.classId)?.name || 'Unknown'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      stu.section.includes('Secondary') ? 'bg-purple-100 text-purple-700' : 
                      stu.section === 'Primary' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {stu.section}
                    </span>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-slate-400 hover:text-blue-600"
                        title="View Report Card"
                        onClick={() => navigate(`/report-card/${stu.id}`)}
                      >
                        <BookOpen className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-slate-300 hover:text-red-500"
                        onClick={async () => {if(confirm('Delete student?')) await deleteDoc(doc(db,'students',stu.id))}}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
