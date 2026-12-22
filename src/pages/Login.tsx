import { useState, type FormEvent } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { usernameToEmail, USERNAME_EMAIL_DOMAIN } from '../lib/authUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { LogIn, UserPlus, GraduationCap, User, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const EXPECTED_AUTH_ERRORS = new Set([
  'auth/invalid-credential',
  'auth/wrong-password',
  'auth/user-not-found',
  'auth/invalid-email',
  'auth/email-already-in-use',
  'auth/weak-password',
  'auth/operation-not-allowed',
  'auth/too-many-requests',
  'auth/network-request-failed',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
]);

function getAuthErrorMessage(code?: string, isEmail = false): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return isEmail
        ? 'Invalid email or password. If this account was previously created with Google, use "Set / reset password" or sign in with Google below.'
        : 'Invalid username or password. Please check your details and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid username (letters, numbers, dots, or underscores) or email address.';
    case 'auth/email-already-in-use':
      return isEmail
        ? 'An account with this email already exists. Sign in below, reset your password, or continue with Google.'
        : 'An account with this username already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/operation-not-allowed':
      return 'Username/Password sign-in is not yet enabled. In the Firebase Console, open Authentication → Sign-in method and enable Email/Password.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled.';
    default:
      return 'Unable to complete sign in. Please try again.';
  }
}

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const normalizedEmail = usernameToEmail(username);
  const isRealEmail =
    username.includes('@') && !normalizedEmail.endsWith(`@${USERNAME_EMAIL_DOMAIN}`);

  const handleAuthError = (error: unknown, fallbackToast: string) => {
    const code = (error as { code?: string })?.code;
    if (code && !EXPECTED_AUTH_ERRORS.has(code)) {
      console.warn('Unexpected auth error code:', code);
    }
    if (code === 'auth/email-already-in-use') {
      setIsRegistering(false);
    }
    setErrorMessage(getAuthErrorMessage(code, isRealEmail));
    toast.error(fallbackToast);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!normalizedEmail) {
      setErrorMessage('Please enter your username.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }
    if (isRegistering && password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      if (isRegistering) {
        const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        const cleanName = username.trim().split('@')[0];
        if (cleanName) {
          await updateProfile(credential.user, { displayName: cleanName });
        }
        toast.success('Account created and signed in');
      } else {
        await signInWithEmailAndPassword(auth, normalizedEmail, password);
        toast.success('Signed in successfully');
      }
      navigate('/');
    } catch (error: unknown) {
      handleAuthError(error, isRegistering ? 'Account creation failed' : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    if (!isRealEmail) {
      setErrorMessage('Enter your full email address to receive a password reset link, or ask your IT Administrator.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      setInfoMessage(`Password reset link sent to ${normalizedEmail}. Check your inbox (and spam folder).`);
      toast.success('Password reset email sent');
    } catch (error: unknown) {
      handleAuthError(error, 'Could not send reset email');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Signed in successfully');
      navigate('/');
    } catch (error: unknown) {
      handleAuthError(error, 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="w-full border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden">
          <div className="h-2 bg-blue-600" />
          <CardHeader className="text-center pb-6 pt-10">
            <div className="mx-auto w-16 h-16 bg-blue-600/10 rounded-full flex items-center justify-center mb-4 ring-1 ring-blue-500/20">
              <GraduationCap className="w-8 h-8 text-blue-500" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-white mb-1">
              First Royal International School
            </CardTitle>
            <CardDescription className="text-slate-400 text-base">
              Result Management System
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{infoMessage}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="username" className="text-slate-300 text-xs font-medium uppercase tracking-wider">
                  Username
                </Label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Enter your username or email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    required
                    className="h-11 pl-10 pr-3 bg-slate-950/60 border-slate-700 text-slate-100 placeholder:text-slate-500 focus-visible:border-blue-500 focus-visible:ring-blue-500/30"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-slate-300 text-xs font-medium uppercase tracking-wider">
                    Password
                  </Label>
                  {!isRegistering && isRealEmail && (
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      disabled={loading}
                      className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Set / reset password
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isRegistering ? 'new-password' : 'current-password'}
                    placeholder={isRegistering ? 'Create a password (min. 6 characters)' : 'Enter your password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    required
                    className="h-11 pl-10 pr-10 bg-slate-950/60 border-slate-700 text-slate-100 placeholder:text-slate-500 focus-visible:border-blue-500 focus-visible:ring-blue-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 text-base bg-blue-600 hover:bg-blue-500 text-white transition-all duration-200 shadow-lg shadow-blue-900/20"
                id="login-button"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {isRegistering ? 'Creating account...' : 'Signing in...'}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {isRegistering ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                    {isRegistering ? 'Create Account' : 'Sign In'}
                  </span>
                )}
              </Button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering((prev) => !prev);
                    setErrorMessage(null);
                    setInfoMessage(null);
                  }}
                  disabled={loading}
                  className="text-xs text-slate-400 hover:text-blue-400 transition-colors"
                >
                  {isRegistering
                    ? 'Already have an account? Sign in'
                    : 'First time here? Create an account'}
                </button>
              </div>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-800" />
                <span className="shrink-0 mx-3 text-[10px] uppercase tracking-widest text-slate-500">or</span>
                <div className="flex-grow border-t border-slate-800" />
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full h-10 text-sm bg-transparent border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Sign in with Google
              </Button>
            </form>
          </CardContent>
          <CardFooter className="bg-slate-950/50 py-5 border-t border-slate-800 flex flex-col gap-1.5">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Authorized Access Only</p>
            <p className="text-[10px] text-slate-600 text-center px-4">
              If you don't have an account, please contact the IT Administrator to set up your profile and assignments.
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
