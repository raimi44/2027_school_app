import { useState, useEffect } from 'react';
import React from 'react';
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
import { BookPlus, Trash2, Edit2, Search } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Subject, Section } from '@/types';
import { toast } from 'sonner';

export default function SubjectManagement() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    section: 'Secondary' as Section
  });

  useEffect(() => {
    const q = query(collection(db, 'subjects'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) return toast.error('Fill required fields');
    try {
      const id = `${formData.section}_${formData.code}`.toUpperCase().replace(/\s+/g, '_');
      await setDoc(doc(db, 'subjects', id), formData);
      toast.success('Subject added');
      setIsAddOpen(false);
      setFormData({ name: '', code: '', section: 'Secondary' });
    } catch (error) {
      toast.error('Failed to add subject');
    }
  };

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Subject Registry</h1>
          <p className="text-sm text-slate-500">Define the courses offered across all sections.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input 
              placeholder="Search subjects..." 
              className="pl-9 w-64 bg-slate-50 border-slate-200"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger render={<Button className="bg-blue-600 hover:bg-blue-500 shadow-md" />}>
              <BookPlus className="w-4 h-4 mr-2" /> New Subject
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Register Subject</DialogTitle></DialogHeader>
              <form onSubmit={handleAddSubject} className="space-y-4 py-4">
                <div className="space-y-1"><Label>Subject Name</Label><Input placeholder="e.g. Mathematics" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                <div className="space-y-1"><Label>Subject Code</Label><Input placeholder="e.g. MTH101" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} /></div>
                <div className="space-y-1"><Label>Academic Section</Label>
                  <Select value={formData.section} onValueChange={(v: Section) => setFormData({...formData, section: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Nursery">Nursery</SelectItem>
                      <SelectItem value="Primary">Primary</SelectItem>
                      <SelectItem value="Junior Secondary">Junior Secondary</SelectItem>
                      <SelectItem value="Senior Secondary">Senior Secondary</SelectItem>
                      <SelectItem value="Secondary">Secondary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full bg-blue-600 mt-4">Save Subject</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-12 text-center">Code</TableHead>
              <TableHead>Subject Title</TableHead>
              <TableHead>Section</TableHead>
              <TableHead className="text-right pr-6">Management</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="h-48 text-center text-slate-400">Loading...</TableCell></TableRow>
            ) : filteredSubjects.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="h-48 text-center text-slate-400 italic">No subjects found.</TableCell></TableRow>
            ) : (
              filteredSubjects.sort((a,b) => a.section.localeCompare(b.section)).map((sub) => (
                <TableRow key={sub.id} className="group hover:bg-slate-50/50">
                  <TableCell className="text-center font-mono text-[10px] font-bold text-blue-600 bg-blue-50/30">{sub.code}</TableCell>
                  <TableCell className="font-semibold text-slate-700">{sub.name}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      sub.section.includes('Secondary') ? 'bg-purple-100 text-purple-700' : 
                      sub.section === 'Primary' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {sub.section}
                    </span>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-slate-400 hover:text-red-600"
                        onClick={async () => {if(confirm('Delete subject?')) await deleteDoc(doc(db,'subjects',sub.id))}}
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
