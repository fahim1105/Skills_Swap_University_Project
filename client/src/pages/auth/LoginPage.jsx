import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Repeat, Mail, Lock, LogIn, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginWithEmail, loginWithGoogle, loginWithDemoAccount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const destination = location.state?.from?.pathname || '/dashboard';

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    try {
      setSubmitting(true);
      await loginWithEmail(email, password);
      navigate(destination, { replace: true });
    } catch {
      // Handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setSubmitting(true);
      await loginWithGoogle();
      navigate(destination, { replace: true });
    } catch {
      // Handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSignIn = async (role) => {
    try {
      setSubmitting(true);
      if (role === 'admin') {
        await loginWithDemoAccount({
          firebaseUid: 'admin-seed-uid',
          email: 'admin@skillswap.edu',
          name: 'Campus Admin',
          role: 'admin',
          bio: 'University Information Systems administrator.',
          photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        });
        navigate('/admin', { replace: true });
      } else if (role === 'sophia') {
        await loginWithDemoAccount({
          firebaseUid: 'user-sophia-uid',
          email: 'sophia@student.edu',
          name: 'Sophia Chen',
          role: 'member',
          bio: 'Data Science sophomore proficient in Python and pandas.',
          photoURL: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
        });
        navigate(destination, { replace: true });
      } else {
        await loginWithDemoAccount({
          firebaseUid: 'user-alex-uid',
          email: 'alex@student.edu',
          name: 'Alex Rivera',
          role: 'member',
          bio: 'Full-stack enthusiast experienced in React.',
          photoURL: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
        });
        navigate(destination, { replace: true });
      }
    } catch {
      // Handled
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-base-200">
      <div className="card bg-base-100 border border-base-300 w-full max-w-md p-6 sm:p-8 shadow-sm space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-btn bg-primary text-primary-content flex items-center justify-center font-bold">
              <Repeat className="w-5 h-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-base-content">
              Skill<span className="text-primary">Swap</span>
            </span>
          </Link>
          <h2 className="text-xl font-bold text-base-content">Sign In to Your Account</h2>
          <p className="text-xs text-base-content/70">
            Access your skills, availability calendar, and active swaps
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-base-content">
                University Email
              </span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-base-content">
                Password
              </span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full gap-2"
          >
            {submitting ? (
              <span className="loading loading-spinner loading-xs"></span>
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            <span>Sign In</span>
          </button>
        </form>

        <div className="divider text-xs text-base-content/50 my-2">OR</div>

        {/* Google sign-in */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting}
          className="btn btn-outline w-full gap-2 text-xs font-medium"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* University Viva / Evaluation Fast Switcher */}
        <div className="pt-2 border-t border-base-200">
          <span className="text-xs font-semibold text-base-content/60 block mb-2 text-center uppercase tracking-wider">
            Quick Demo Login (For Viva Evaluation)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoSignIn('admin')}
              className="btn btn-outline btn-xs gap-1"
              title="Sign in as Campus Administrator"
            >
              <ShieldCheck className="w-3 h-3 text-primary" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoSignIn('alex')}
              className="btn btn-outline btn-xs gap-1"
              title="Sign in as Alex Rivera (React Member)"
            >
              <UserCheck className="w-3 h-3 text-secondary" />
              <span>Alex</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoSignIn('sophia')}
              className="btn btn-outline btn-xs gap-1"
              title="Sign in as Sophia Chen (Data Science Member)"
            >
              <UserCheck className="w-3 h-3 text-accent" />
              <span>Sophia</span>
            </button>
          </div>
        </div>

        {/* Link to Register */}
        <p className="text-center text-xs text-base-content/70">
          Do not have a student account yet?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Register Here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
