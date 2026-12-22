import { useState, useEffect } from 'react';
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Shell from '../components/layout/Shell';
import { db } from '@/lib/firebase';
import { 
  doc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs 
} from 'firebase/firestore';
import { Student, Result, Subject, Term, Class } from '@/types';
import { Button } from '@/components/ui/button';
import { Printer, ArrowLeft, GraduationCap, Calendar, BookOpen } from 'lucide-react';

interface FullResult extends Result {
  subjectName: string;
}

export default function ReportCard() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [studentClass, setStudentClass] = useState<Class | null>(null);
  const [results, setResults] = useState<FullResult[]>([]);
  const [loading, setLoading] = useState(true);

  // Term/Session selection (could be dynamic)
  const currentTerm: Term = 'First';
  const currentSession = '2023_2024';

  useEffect(() => {
    async function fetchData() {
      if (!studentId) return;
      try {
        // 1. Fetch Student
        const sDoc = await getDoc(doc(db, 'students', studentId));
        if (!sDoc.exists()) throw new Error('Student not found');
        const sData = { id: sDoc.id, ...sDoc.data() } as Student;
        setStudent(sData);

        // 2. Fetch Class
        if (sData.classId) {
          const cDoc = await getDoc(doc(db, 'classes', sData.classId));
          if (cDoc.exists()) setStudentClass({ id: cDoc.id, ...cDoc.data() } as Class);
        }

        // 3. Fetch Results
        const rQuery = query(
          collection(db, 'results'),
          where('studentId', '==', studentId),
          where('term', '==', currentTerm),
          where('sessionId', '==', currentSession)
        );
        const rSnap = await getDocs(rQuery);
        const resultsData = rSnap.docs.map(d => d.data() as Result);

        // 4. Enrich with Subject Names
        const enriched: FullResult[] = [];
        for (const r of resultsData) {
          const subDoc = await getDoc(doc(db, 'subjects', r.subjectId));
          enriched.push({
            ...r,
            subjectName: subDoc.exists() ? (subDoc.data() as Subject).name : 'Unknown Subject'
          });
        }
        setResults(enriched);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [studentId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading academic record...</div>;
  if (!student) return <div className="p-8 text-center">Student not found.</div>;

  const totalPoints = results.reduce((acc, r) => acc + (r.total || 0), 0);
  const average = results.length > 0 ? (totalPoints / results.length).toFixed(2) : '0.00';

  return (
    <Shell>
      <div className="max-w-4xl mx-auto space-y-6 mb-20">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm print:hidden">
          <Button variant="ghost" onClick={() => navigate(-1)}><ArrowLeft className="w-4 h-4 mr-2" /> Back</Button>
          <Button onClick={handlePrint} className="bg-slate-900 border-slate-800"><Printer className="w-4 h-4 mr-2" /> Print Terminal Report</Button>
        </div>

        <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-lg print:border-none print:shadow-none print:p-0">
          {/* Header */}
          <div className="text-center space-y-2 border-b-4 border-double border-slate-900 pb-8 mb-8">
            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">First Royal International School</h1>
            <p className="text-sm font-bold text-slate-500 italic">...nurturing excellence in character and learning</p>
            <div className="inline-block px-8 py-2 bg-slate-900 text-white rounded-full text-xs font-black uppercase tracking-[0.2em] mt-4">
              Academic Progress Report Card
            </div>
          </div>

          {/* Bio Data */}
          <div className="grid grid-cols-2 gap-8 mb-10 text-xs uppercase tracking-wider font-bold text-slate-600">
            <div className="space-y-3 bg-slate-50 p-6 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-4 h-4 text-slate-400" />
                <span>Student: <span className="text-slate-900 ml-1">{student.name}</span></span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Class: <span className="text-slate-900 ml-1">{studentClass?.name || 'N/A'}</span></span>
              </div>
            </div>
            <div className="space-y-3 bg-slate-50 p-6 rounded-xl border border-slate-100 text-right">
              <div>Term: <span className="text-slate-900 ml-1">{currentTerm} Term</span></div>
              <div>Session: <span className="text-slate-900 ml-1">{currentSession.replace('_', '/')} Academic Year</span></div>
            </div>
          </div>

          {/* Results Table */}
          <div className="border border-slate-900 rounded-lg overflow-hidden mb-10">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-black uppercase tracking-widest text-[10px]">
                  <th className="p-3 text-left border-r border-slate-800">Subject</th>
                  <th className="p-3 text-center border-r border-slate-800">CA 1 (20)</th>
                  <th className="p-3 text-center border-r border-slate-800">CA 2 (20)</th>
                  <th className="p-3 text-center border-r border-slate-800">Exam (60)</th>
                  <th className="p-3 text-center border-r border-slate-800">Total (100)</th>
                  <th className="p-3 text-center">Grade</th>
                </tr>
              </thead>
              <tbody>
                {results.length > 0 ? results.map((r, i) => (
                  <tr key={i} className="border-t border-slate-200">
                    <td className="p-3 font-bold border-r border-slate-100 uppercase">{r.subjectName}</td>
                    <td className="p-3 text-center border-r border-slate-100">{r.ca1}</td>
                    <td className="p-3 text-center border-r border-slate-100">{r.ca2}</td>
                    <td className="p-3 text-center border-r border-slate-100">{r.exam}</td>
                    <td className="p-3 text-center border-r border-slate-100 font-black">{r.total}</td>
                    <td className="p-3 text-center font-black">
                      <span className={`px-2 py-0.5 rounded ${
                        r.grade === 'A' ? 'bg-green-100 text-green-800' :
                        r.grade === 'F' ? 'bg-red-100 text-red-800' : ''
                      }`}>{r.grade}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-slate-400 italic">No academic records found for this term.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Performance Summary */}
          <div className="grid grid-cols-3 gap-4 mb-12">
            <div className="bg-slate-900 text-white p-4 rounded-lg text-center">
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70">Total Score</p>
              <p className="text-2xl font-black">{totalPoints}</p>
            </div>
            <div className="bg-slate-100 p-4 rounded-lg text-center border border-slate-200">
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1 text-slate-500">Average</p>
              <p className="text-2xl font-black text-slate-900">{average}%</p>
            </div>
            <div className="bg-blue-600 text-white p-4 rounded-lg text-center shadow-lg">
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70">Standing</p>
              <p className="text-2xl font-black">{Number(average) >= 50 ? 'PASS' : 'FAIL'}</p>
            </div>
          </div>

          {/* Footer Signatures */}
          <div className="grid grid-cols-2 gap-20 pt-20 border-t border-slate-100 text-[10px] font-bold uppercase tracking-widest text-center text-slate-400">
            <div className="space-y-4">
              <div className="h-12 border-b border-slate-200"></div>
              <p>School Principal Signature</p>
            </div>
            <div className="space-y-4">
              <div className="h-12 border-b border-slate-200"></div>
              <p>Class Teacher Signature</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          .shell-sidebar, .print-hidden { display: none !important; }
          .max-w-4xl { max-width: 100% !important; margin: 0 !important; }
          .shell-content { padding: 0 !important; margin: 0 !important; }
          button { display: none !important; }
        }
      `}</style>
    </Shell>
  );
}
