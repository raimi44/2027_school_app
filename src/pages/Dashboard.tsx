import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { emailToUsername } from '../lib/authUtils';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const { profile, loading, user } = useAuth();
  const navigate = useNavigate();
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/login');
      } else if (profile) {
        if (profile.role === 'admin') {
          navigate('/admin');
        } else if (profile.role === 'teacher') {
          navigate('/teacher');
        }
      }
    }
  }, [loading, profile, user, navigate]);

  const handleBootstrap = async () => {
    if (!user) return;
    setIsInitializing(true);
    try {
      // Use UID as document ID for the primary admin to ensure firestore rules work perfectly
      const adminRef = doc(db, 'staff', user.uid);
      await setDoc(adminRef, {
        name: user.displayName || 'System Admin',
        email: user.email,
        role: 'admin',
        assignedSections: [],
        assignedSubjects: [],
        createdAt: new Date().toISOString()
      });
      toast.success('System initialized. You are now the Administrator.');
      window.location.reload(); // Refresh to update profile state
    } catch (error) {
      console.error(error);
      toast.error('Initialization failed. Check firewall/rules.');
    } finally {
      setIsInitializing(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-screen">Loading dashboard...</div>;

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-screen space-y-6 p-4 text-center bg-slate-50 font-sans">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-2">
           <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m0 0v2m0-2h2m-2 0H10m4-9a4 4 0 11-8 0 4 4 0 018 0zM15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Access Restricted</h1>
          <p className="text-slate-500 max-w-sm mb-6">
            Your account (<strong>{emailToUsername(user?.email)}</strong>) is not yet authorized in the First Royal Int'l Staff database.
          </p>
        </div>

        <div className="space-y-3 w-full max-w-xs">
          <Button 
            onClick={handleBootstrap} 
            disabled={isInitializing}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white h-11"
          >
            {isInitializing ? 'Initializing...' : 'Setup as Primary Admin'}
          </Button>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Only perform this for the initial setup</p>
          
          <div className="pt-6 border-t border-slate-200 mt-6">
            <button 
              onClick={() => navigate('/login')}
              className="text-xs text-slate-500 hover:text-blue-600 transition-colors"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
