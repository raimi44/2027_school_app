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
import { Plus, Trash2, LayoutGrid, Layers } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Class, Section } from '@/types';
import { toast } from 'sonner';

export default function ClassManagement() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    section: 'Secondary' as Section
  });

  useEffect(() => {
    const q = query(collection(db, 'classes'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Class)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return toast.error('Name is required');
    try {
      const id = `${formData.section}_${formData.name}`.toUpperCase().replace(/\s+/g, '_');
      await setDoc(doc(db, 'classes', id), formData);
      toast.success('Class created');
      setIsAddOpen(false);
      setFormData({ name: '', section: 'Secondary' });
    } catch (error) {
      toast.error('Failed to create class');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Class Management</h1>
          <p className="text-sm text-slate-500">Define academic levels and grade groups.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={<Button className="bg-blue-600 hover:bg-blue-500 shadow-md" />}>
            <Plus className="w-4 h-4 mr-2" /> Add New Class
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Academic Class</DialogTitle></DialogHeader>
            <form onSubmit={handleAddClass} className="space-y-4 py-4">
              <div className="space-y-1"><Label>Class Name</Label><Input placeholder="e.g. JSS 1, Primary 4" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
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
              <Button type="submit" className="w-full bg-blue-600 mt-4">Create Class</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(['Nursery', 'Primary', 'Junior Secondary', 'Senior Secondary'] as Section[]).map(section => (
          <div key={section} className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <div className={`p-1.5 rounded-lg ${
                section.includes('Secondary') ? 'bg-purple-100 text-purple-600' :
                section === 'Primary' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
              }`}>
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="font-bold text-slate-800 uppercase tracking-widest text-[10px]">{section}</h2>
            </div>
            
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <Table>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell className="h-24 text-center text-slate-400 text-xs">Loading...</TableCell></TableRow>
                  ) : classes.filter(c => c.section === section).length === 0 ? (
                    <TableRow><TableCell className="h-24 text-center text-slate-400 italic text-xs">No classes defined.</TableCell></TableRow>
                  ) : (
                    classes.filter(c => c.section === section).map(cls => (
                      <TableRow key={cls.id} className="group transition-colors hover:bg-slate-50/50">
                        <TableCell className="font-medium text-slate-700 py-4 pl-6">
                          <div className="flex items-center gap-3">
                            <LayoutGrid className="w-3 h-3 text-slate-300" />
                            {cls.name}
                          </div>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="w-8 h-8 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={async () => {if(confirm('Delete class?')) await deleteDoc(doc(db,'classes',cls.id))}}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
