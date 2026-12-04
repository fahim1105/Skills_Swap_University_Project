import { User } from '../models/User.js';

// Sync Firebase authenticated user into MongoDB
export const syncUser = async (req, res, next) => {
  try {
    const { uid, email, name, photoURL } = req.firebaseUser || {};
    const { name: bodyName, email: bodyEmail, photoURL: bodyPhoto } = req.body || {};

    const userEmail = email || bodyEmail;
    const userUid = uid || req.body.firebaseUid;

    if (!userUid || !userEmail) {
      return res.status(400).json({ message: 'User identification and email are required.' });
    }

    let user = await User.findOne({ firebaseUid: userUid });

    if (!user) {
      // Check if user with this email already exists
      user = await User.findOne({ email: userEmail });
      if (user) {
        user.firebaseUid = userUid;
        if (bodyName || name) user.name = bodyName || name || user.name;
        if (bodyPhoto || photoURL) user.photoURL = bodyPhoto || photoURL || user.photoURL;
        await user.save();
      } else {
        // First user can be admin if no users exist, or default member
        const userCount = await User.countDocuments();
        const role = userCount === 0 ? 'admin' : 'member';

        user = await User.create({
          firebaseUid: userUid,
          uid: userUid,
          email: userEmail,
          name: bodyName || name || userEmail.split('@')[0],
          photoURL: bodyPhoto || photoURL || '',
          role,
        });
      }
    } else {
      // Update profile info if changed
      let hasUpdate = false;
      if (bodyName && bodyName !== user.name) {
        user.name = bodyName;
        hasUpdate = true;
      }
      if (bodyPhoto && bodyPhoto !== user.photoURL) {
        user.photoURL = bodyPhoto;
        hasUpdate = true;
      }
      if (hasUpdate) await user.save();
    }

    if (user.isBanned) {
      return res.status(403).json({
        message: 'Your account has been suspended by an administrator.',
        isBanned: true,
      });
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// Get current user profile
export const getMe = async (req, res) => {
  if (!req.user) {
    return res.status(404).json({ message: 'User profile not found in database.' });
  }
  res.status(200).json(req.user);
};
