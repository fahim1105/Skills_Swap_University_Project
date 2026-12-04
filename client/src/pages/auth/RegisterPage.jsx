import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Repeat, Mail, Lock, User, UserPlus, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { registerWithEmail, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long.');
      return;
    }

    try {
      setSubmitting(true);
      await registerWithEmail(email, password, name.trim(), bio.trim());
      navigate('/dashboard', { replace: true });
    } catch {
      // Error handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setSubmitting(true);
      await loginWithGoogle();
      navigate('/dashboard', { replace: true });
    } catch {
      // Handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-base-200 py-12">
      <div className="card bg-base-100 border border-base-300 w-full max-w-lg p-6 sm:p-8 shadow-sm space-y-6">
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
          <h2 className="text-xl font-bold text-base-content">Create Student Account</h2>
          <p className="text-xs text-base-content/70">
            Join the peer learning community and start swapping skills
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-base-content">
                Full Name *
              </span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Elena Rostova"
                className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-base-content">
                University Email *
              </span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@university.edu"
                className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-base-content">
                  Password *
                </span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-base-content">
                  Confirm Password *
                </span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="input input-bordered w-full pl-9 bg-base-100 text-sm"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold text-base-content">
                Brief Academic Bio (Optional)
              </span>
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. CS junior passionate about algorithms and systems programming..."
              className="textarea textarea-bordered w-full bg-base-100 text-sm h-20"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full gap-2"
          >
            {submitting ? (
              <span className="loading loading-spinner loading-xs"></span>
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            <span>Complete Registration</span>
          </button>
        </form>

        <div className="divider text-xs text-base-content/50 my-2">OR</div>

        {/* Google sign-in */}
        <button
          type="button"
          onClick={handleGoogleSignUp}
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
          <span>Register with Google</span>
        </button>

        <p className="text-center text-xs text-base-content/70">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
