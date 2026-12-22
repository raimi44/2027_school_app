import { useState, useEffect } from 'react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { UserPlus, Trash2, Shield, User as UserIcon, BookOpen, Save } from 'lucide-react';
import { db } from '@/lib/firebase';
import { usernameToEmail, emailToUsername } from '@/lib/authUtils';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { Staff, Role, Section, Subject } from '@/types';
import { toast } from 'sonner';

export default function StaffManagement() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'teacher' as Role
  });

  const [assignmentData, setAssignmentData] = useState<{
    sections: Section[];
    subjects: string[];
  }>({
    sections: [],
    subjects: []
  });

  useEffect(() => {
    const qStaff = query(collection(db, 'staff'));
    const unsubStaff = onSnapshot(qStaff, (snapshot) => {
      setStaff(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Staff)));
      setLoading(false);
    });

    const qSubs = query(collection(db, 'subjects'));
    const unsubSubs = onSnapshot(qSubs, (snapshot) => {
      setSubjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject)));
    });

    return () => {
      unsubStaff();
      unsubSubs();
    };
  }, []);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return toast.error('Fill required fields');
    try {
      const normalizedEmail = usernameToEmail(formData.email);
      if (!normalizedEmail) return toast.error('Enter a valid username or email');
      const staffId = normalizedEmail.replace(/[^a-z0-9]/g, '_');
      await setDoc(doc(db, 'staff', staffId), {
        ...formData,
        email: normalizedEmail,
        assignedSections: [],
        assignedSubjects: [],
        createdAt: new Date().toISOString()
      });
      toast.success('Staff authorized');
      setIsAddOpen(false);
      setFormData({ name: '', email: '', role: 'teacher' });
    } catch (error) {
      toast.error('Failed to authorize');
    }
  };

  const openAssign = (s: Staff) => {
    setSelectedStaff(s);
    setAssignmentData({
      sections: s.assignedSections || [],
      subjects: s.assignedSubjects || []
    });
    setIsAssignOpen(true);
  };

  const handleSaveAssignments = async () => {
    if (!selectedStaff) return;
    try {
      await updateDoc(doc(db, 'staff', selectedStaff.id), {
        assignedSections: assignmentData.sections,
        assignedSubjects: assignmentData.subjects
      });
      toast.success('Assignments updated');
      setIsAssignOpen(false);
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const toggleSection = (section: Section) => {
    setAssignmentData(prev => ({
      ...prev,
      sections: prev.sections.includes(section)
        ? prev.sections.filter(s => s !== section)
        : [...prev.sections, section]
    }));
  };

  const toggleSubject = (subjectId: string) => {
    setAssignmentData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subjectId)
        ? prev.subjects.filter(id => id !== subjectId)
        : [...prev.subjects, subjectId]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Staff Management</h1>
          <p className="text-sm text-slate-500">Authorize accounts and assign teaching loads.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={<Button className="bg-blue-600 hover:bg-blue-500 shadow-md" />}><UserPlus className="w-4 h-4 mr-2" /> Authorize Staff</DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Authorize Access</DialogTitle></DialogHeader>
            <form onSubmit={handleAddStaff} className="space-y-4 py-4">
              <div className="space-y-1"><Label>Name</Label><Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
              <div className="space-y-1"><Label>Username or Email</Label><Input type="text" placeholder="e.g. john.doe" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} /></div>
              <div className="space-y-1"><Label>Role</Label>
                <Select value={formData.role} onValueChange={(v: Role) => setFormData({...formData, role: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="teacher">Teacher</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-blue-600 mt-4">Save Profile</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Assign Workload: {selectedStaff?.name}</DialogTitle>
            <DialogDescription>Select the sections and subjects this teacher is responsible for.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3">Sections</h3>
              <div className="flex flex-wrap gap-4">
                {(['Nursery', 'Primary', 'Junior Secondary', 'Senior Secondary', 'Secondary'] as Section[]).map(s => (
                  <div key={s} className="flex items-center space-x-2 border p-3 rounded-lg min-w-[140px]">
                    <Checkbox id={`sec-${s}`} checked={assignmentData.sections.includes(s)} onCheckedChange={() => toggleSection(s)} />
                    <Label htmlFor={`sec-${s}`} className="cursor-pointer font-medium text-xs">{s}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3">Subjects</h3>
              <div className="grid grid-cols-2 gap-2">
                {subjects.length > 0 ? subjects.map(sub => (
                  <div key={sub.id} className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50">
                    <Checkbox id={`sub-${sub.id}`} checked={assignmentData.subjects.includes(sub.id)} onCheckedChange={() => toggleSubject(sub.id)} />
                    <Label htmlFor={`sub-${sub.id}`} className="cursor-pointer text-xs">
                      <span className="font-bold">{sub.code}</span> - {sub.name} 
                      <span className="ml-1 text-[8px] bg-slate-200 px-1 rounded">{sub.section}</span>
                    </Label>
                  </div>
                )) : <p className="text-xs text-slate-400 italic col-span-2">No subjects found in database.</p>}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveAssignments} className="bg-blue-600"><Save className="w-4 h-4 mr-2" /> Save Assignments</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-12 text-center">#</TableHead>
              <TableHead>Staff Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Assignments</TableHead>
              <TableHead className="text-right pr-6">Management</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {staff.map((s, idx) => (
              <TableRow key={s.id}>
                <TableCell className="text-center font-mono text-xs text-slate-400">{String(idx+1).padStart(2,'0')}</TableCell>
                <TableCell className="font-semibold">{s.name}<br/><span className="text-[10px] text-slate-400">{emailToUsername(s.email)}</span></TableCell>
                <TableCell><span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${s.role==='admin'?'bg-blue-100 text-blue-700':'bg-slate-100 text-slate-600'}`}>{s.role}</span></TableCell>
                <TableCell>
                   <div className="flex flex-wrap gap-1">
                     {s.assignedSections?.map(sec => <span key={sec} className="text-[8px] bg-indigo-50 text-indigo-600 px-1 rounded border border-indigo-100">{sec}</span>)}
                     {s.assignedSubjects?.length ? <span className="text-[8px] bg-green-50 text-green-600 px-1 rounded border border-green-100">{s.assignedSubjects.length} Subjects</span> : null}
                   </div>
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-blue-600" onClick={() => openAssign(s)}><BookOpen className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600" onClick={async () => {if(confirm('Remove?')) await deleteDoc(doc(db,'staff',s.id))}}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
