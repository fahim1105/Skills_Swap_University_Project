import { admin, firebaseInitialized } from '../config/firebase.js';
import { User } from '../models/User.js';

export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split('Bearer ')[1].trim();
    let decodedUid = null;
    let decodedEmail = null;
    let decodedName = null;
    let decodedPhoto = null;

    // 1. Try Firebase Admin verification
    try {
      if (firebaseInitialized) {
        const decoded = await admin.auth().verifyIdToken(token);
        decodedUid = decoded.uid;
        decodedEmail = decoded.email;
        decodedName = decoded.name;
        decodedPhoto = decoded.picture;
      } else {
        throw new Error('Firebase Admin not initialized');
      }
    } catch (fbErr) {
      console.warn('Firebase ID Token verification notice:', fbErr.message);

      // 2. Dev mode / fallback token handling for testing without live Google credentials
      if (process.env.FIREBASE_DEV_MODE === 'true' || token.startsWith('dev-token-')) {
        try {
          if (token.startsWith('dev-token-')) {
            decodedUid = token.replace('dev-token-', '');
          } else {
            // Attempt standard base64 jwt payload decode
            const parts = token.split('.');
            if (parts.length >= 2) {
              const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
              decodedUid = payload.user_id || payload.sub || payload.uid;
              decodedEmail = payload.email;
              decodedName = payload.name;
              decodedPhoto = payload.picture;
            } else {
              decodedUid = token;
            }
          }
        } catch {
          decodedUid = token;
        }
      } else {
        return res.status(401).json({ message: 'Invalid or expired authentication token.', error: fbErr.message });
      }
    }

    if (!decodedUid) {
      return res.status(401).json({ message: 'Could not resolve user identity from token.' });
    }

    // Attach basic decoded info to request
    req.firebaseUser = {
      uid: decodedUid,
      email: decodedEmail,
      name: decodedName,
      photoURL: decodedPhoto,
    };

    // Find MongoDB user
    const user = await User.findOne({ firebaseUid: decodedUid });
    if (user) {
      if (user.isBanned) {
        return res.status(403).json({
          message: 'Your account has been suspended by an administrator.',
          isBanned: true,
        });
      }
      req.user = user;
    }

    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ message: 'Token authentication failed.' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Admin privileges required.' });
  }
  next();
};
