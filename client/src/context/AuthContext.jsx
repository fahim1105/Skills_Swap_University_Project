import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase.js';
import { authApi } from '../api/authApi.js';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync token into global reference for Axios interceptor
  const getIdTokenSafe = useCallback(async () => {
    if (auth.currentUser) {
      try {
        return await auth.currentUser.getIdToken();
      } catch {
        return token || localStorage.getItem('skillswap_token');
      }
    }
    return token || localStorage.getItem('skillswap_token');
  }, [token]);

  useEffect(() => {
    window.__getFirebaseToken = getIdTokenSafe;
  }, [getIdTokenSafe]);

  // Sync user with backend MongoDB
  const syncWithBackend = useCallback(async (fbUser, customPayload = {}) => {
    try {
      const idToken = await fbUser.getIdToken();
      setToken(idToken);
      localStorage.setItem('skillswap_token', idToken);

      const payload = {
        name: customPayload.name || fbUser.displayName || fbUser.email?.split('@')[0],
        email: fbUser.email,
        photoURL: customPayload.photoURL || fbUser.photoURL || '',
        bio: customPayload.bio || '',
      };

      const res = await authApi.syncUser(payload, idToken);
      setUser(res.data);
      return res.data;
    } catch (error) {
      console.error('Failed to sync user with backend:', error);
      if (error.response?.data?.isBanned) {
        toast.error('Your account has been suspended by an administrator.');
        await signOut(auth);
        setUser(null);
        setFirebaseUser(null);
        setToken(null);
        localStorage.removeItem('skillswap_token');
      } else {
        toast.error(error.response?.data?.message || 'Authentication synchronization failed.');
      }
      throw error;
    }
  }, []);

  // Listen for Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentFbUser) => {
      setFirebaseUser(currentFbUser);
      if (currentFbUser) {
        try {
          await syncWithBackend(currentFbUser);
        } catch {
          // Handled in syncWithBackend
        }
      } else {
        // If not logged in via Firebase, check if demo token exists in localStorage
        const storedToken = localStorage.getItem('skillswap_token');
        const storedUser = localStorage.getItem('skillswap_demo_user');
        if (storedToken && storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setToken(storedToken);
            setUser(parsedUser);
          } catch {
            localStorage.removeItem('skillswap_token');
            localStorage.removeItem('skillswap_demo_user');
          }
        } else {
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    });

    // Listen for banned user event from axios interceptor
    const handleBanned = (e) => {
      toast.error(e.detail?.message || 'Your account has been suspended.');
      logout();
    };
    window.addEventListener('account_banned', handleBanned);

    return () => {
      unsubscribe();
      window.removeEventListener('account_banned', handleBanned);
    };
  }, [syncWithBackend]);

  // Email and password login
  const loginWithEmail = async (email, password) => {
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const syncedUser = await syncWithBackend(cred.user);
      toast.success(`Welcome back, ${syncedUser.name}!`);
      return syncedUser;
    } catch (err) {
      let message = err.message || 'Failed to sign in. Please verify your credentials.';
      if (err.code === 'auth/operation-not-allowed') {
        message = 'Email/Password sign-in is not enabled in Firebase Console! Go to Firebase Console > Authentication > Sign-in method and enable Email/Password.';
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        message = 'Invalid email or password.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please provide a valid university email address.';
      }
      toast.error(message, { duration: 6000 });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Email and password registration
  const registerWithEmail = async (email, password, name, bio) => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name) {
        await updateFirebaseProfile(cred.user, { displayName: name });
      }
      const syncedUser = await syncWithBackend(cred.user, { name, bio });
      toast.success(`Account registered successfully! Welcome to Skill Swap.`);
      return syncedUser;
    } catch (err) {
      let message = err.message || 'Registration failed. Please try again.';
      if (err.code === 'auth/operation-not-allowed') {
        message = 'Email/Password sign-in is not enabled in Firebase Console! Go to Firebase Console > Authentication > Sign-in method and enable Email/Password.';
      } else if (err.code === 'auth/email-already-in-use') {
        message = 'An account with this email already exists.';
      } else if (err.code === 'auth/weak-password') {
        message = 'Password should be at least 6 characters long.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please provide a valid university email address.';
      }
      toast.error(message, { duration: 6000 });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Google sign in popup
  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const syncedUser = await syncWithBackend(cred.user);
      toast.success(`Signed in as ${syncedUser.name}!`);
      return syncedUser;
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        toast.error('Google sign-in could not be completed.');
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Viva demo login fast-switcher (allows teachers & evaluators to test roles instantly)
  const loginWithDemoAccount = async (demoProfile) => {
    setLoading(true);
    try {
      const devToken = `dev-token-${demoProfile.firebaseUid}`;
      localStorage.setItem('skillswap_token', devToken);
      setToken(devToken);

      const res = await authApi.syncUser({
        firebaseUid: demoProfile.firebaseUid,
        email: demoProfile.email,
        name: demoProfile.name,
        photoURL: demoProfile.photoURL,
        bio: demoProfile.bio,
      });

      setUser(res.data);
      localStorage.setItem('skillswap_demo_user', JSON.stringify(res.data));
      toast.success(`Active profile switched to ${res.data.name} (${res.data.role})`);
      return res.data;
    } catch (err) {
      toast.error('Could not switch to demo profile.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // In case offline / demo user
    }
    localStorage.removeItem('skillswap_token');
    localStorage.removeItem('skillswap_demo_user');
    setUser(null);
    setFirebaseUser(null);
    setToken(null);
    toast.success('Logged out successfully.');
  };

  // Refresh user data from DB
  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await authApi.getMe();
      setUser(res.data);
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  };

  const value = {
    user,
    firebaseUser,
    role: user?.role || 'guest',
    isAdmin: user?.role === 'admin',
    isMember: !!user && user?.role === 'member',
    isAuthenticated: !!user,
    loading,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    loginWithDemoAccount,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
