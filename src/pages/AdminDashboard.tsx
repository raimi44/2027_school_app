import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import Shell from '../components/layout/Shell';
import AdminOverview from './admin/AdminOverview';
import StaffManagement from './admin/StaffManagement';
import StudentManagement from './admin/StudentManagement';
import SubjectManagement from './admin/SubjectManagement';
import ClassManagement from './admin/ClassManagement';

export default function AdminDashboard() {
  useEffect(() => {
    // Seed Mathematics for Senior Secondary if not exists
    const seedSubject = async () => {
      const subId = 'SENIOR SECONDARY_MTH';
      const docRef = doc(db, 'subjects', subId);
      const snap = await getDoc(docRef);
      if (!snap.exists()) {
        await setDoc(docRef, {
          name: 'Mathematics',
          code: 'MTH',
          section: 'Senior Secondary'
        });
      }
    };
    seedSubject();
  }, []);

  return (
    <Shell>
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="staff" element={<StaffManagement />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="subjects" element={<SubjectManagement />} />
        <Route path="classes" element={<ClassManagement />} />
      </Routes>
    </Shell>
  );
}
