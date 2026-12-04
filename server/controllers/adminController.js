import { User } from '../models/User.js';
import { Skill } from '../models/Skill.js';
import { SwapRequest } from '../models/SwapRequest.js';
import { Report } from '../models/Report.js';
import { Category } from '../models/Category.js';

// Get comprehensive admin stats
export const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSkills = await Skill.countDocuments({ isRemoved: false });
    const activeSwaps = await SwapRequest.countDocuments({ status: 'accepted' });
    const completedSwaps = await SwapRequest.countDocuments({ status: 'completed' });
    const openReports = await Report.countDocuments({ status: 'open' });

    // Monthly completed swaps (last 6 months) for Recharts chart
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const monthlyStats = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

      const count = await SwapRequest.countDocuments({
        status: 'completed',
        updatedAt: { $gte: start, $lte: end },
      });

      monthlyStats.push({
        month: monthNames[d.getMonth()],
        completed: count,
      });
    }

    // Category distribution for chart
    const categories = await Category.find();
    const categoryDistribution = await Promise.all(
      categories.map(async (cat) => {
        const count = await Skill.countDocuments({ category: cat._id, isRemoved: false });
        return {
          name: cat.name,
          count,
        };
      })
    );

    res.status(200).json({
      counts: {
        totalUsers,
        totalSkills,
        activeSwaps,
        completedSwaps,
        openReports,
      },
      monthlyStats,
      categoryDistribution: categoryDistribution.filter((c) => c.count > 0),
    });
  } catch (error) {
    next(error);
  }
};

// Manage Users: search, filter, paginate
export const getAdminUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
      ];
    }

    if (role && ['member', 'admin'].includes(role)) {
      query.role = role;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const totalUsers = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      users,
      totalUsers,
      totalPages: Math.ceil(totalUsers / Number(limit)) || 1,
      currentPage: Number(page),
    });
  } catch (error) {
    next(error);
  }
};

// Ban or unban user
export const toggleBanUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot ban your own administrator account.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.isBanned = !user.isBanned;
    await user.save();

    res.status(200).json({
      message: `User ${user.name} has been ${user.isBanned ? 'banned' : 'unbanned'}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Delete user permanently
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Soft remove associated skills
    await Skill.updateMany({ owner: id }, { isRemoved: true });
    await User.findByIdAndDelete(id);

    res.status(200).json({ message: 'User account and associated content removed.' });
  } catch (error) {
    next(error);
  }
};

// Manage Skills: list all skills including removed ones with filters
export const getAdminSkills = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const totalSkills = await Skill.countDocuments(query);
    const skills = await Skill.find(query)
      .populate('owner', 'name email isBanned')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      skills,
      totalSkills,
      totalPages: Math.ceil(totalSkills / Number(limit)) || 1,
      currentPage: Number(page),
    });
  } catch (error) {
    next(error);
  }
};

// Remove or restore skill (admin)
export const toggleRemoveSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const skill = await Skill.findById(id);

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    skill.isRemoved = !skill.isRemoved;
    await skill.save();

    res.status(200).json({
      message: `Skill "${skill.title}" has been ${skill.isRemoved ? 'removed' : 'restored'}.`,
      skill,
    });
  } catch (error) {
    next(error);
  }
};
