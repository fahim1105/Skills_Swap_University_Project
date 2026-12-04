import { User } from '../models/User.js';
import { Skill } from '../models/Skill.js';
import { Slot } from '../models/Slot.js';

// Get public profile of a user
export const getUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('name email photoURL bio role createdAt isBanned');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.isBanned) {
      return res.status(404).json({ message: 'This user account is suspended.' });
    }

    const skills = await Skill.find({ owner: id, isRemoved: false }).populate('category', 'name');
    const freeSlots = await Slot.find({ user: id, status: 'free' });

    res.status(200).json({
      user,
      skills,
      freeSlots,
    });
  } catch (error) {
    next(error);
  }
};

// Update current user's profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, photoURL } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name) user.name = name.trim();
    if (typeof bio === 'string') user.bio = bio.trim();
    if (photoURL) user.photoURL = photoURL.trim();

    await user.save();
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
