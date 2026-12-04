import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyA2bvrbWOFziYQ1jPNPqMTOVsp1wYFNCEU",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "skillsswap-d01c0.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "skillsswap-d01c0",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "skillsswap-d01c0.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "100443067629",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:100443067629:web:7a1c4e6997930c2d0aa8e4"
};

// Initialize Firebase client
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export default app;
