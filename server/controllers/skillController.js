import { Skill } from '../models/Skill.js';
import { Slot } from '../models/Slot.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';

// Resolve category ObjectId from either existing ID or a user-supplied custom domain name
const resolveCategoryId = async (category, customCategory) => {
  if (customCategory && customCategory.trim()) {
    const cleanName = customCategory.trim();
    const escaped = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let catDoc = await Category.findOne({ name: { $regex: new RegExp(`^${escaped}$`, 'i') } });
    if (!catDoc) {
      catDoc = await Category.create({ name: cleanName });
    }
    return catDoc._id;
  }
  return category;
};

// Explore all available skills with search and filters
export const getSkills = async (req, res, next) => {
  try {
    const { search, category, level, page = 1, limit = 9 } = req.query;

    const query = { isRemoved: false };

    // Find banned user ids to exclude
    const bannedUsers = await User.find({ isBanned: true }).select('_id');
    const bannedUserIds = bannedUsers.map((u) => u._id);
    query.owner = { $nin: bannedUserIds };

    if (category) {
      query.category = category;
    }

    if (level && ['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
      query.level = level;
    }

    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { wantedSkills: { $regex: term, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const totalSkills = await Skill.countDocuments(query);
    const skills = await Skill.find(query)
      .populate('owner', 'name email photoURL bio')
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

// Get single skill details with owner's active free slots
export const getSkillById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const skill = await Skill.findOne({ _id: id, isRemoved: false })
      .populate('owner', 'name email photoURL bio createdAt')
      .populate('category', 'name');

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found or has been removed.' });
    }

    // Check if owner is banned
    const owner = await User.findById(skill.owner._id);
    if (owner && owner.isBanned) {
      return res.status(404).json({ message: 'The creator of this skill is no longer active.' });
    }

    // Get owner's active slots (free & booked, filter out expired one-time slots)
    const todayStr = new Date().toISOString().split('T')[0];
    const slots = await Slot.find({
      user: skill.owner._id,
      $or: [
        { repeat: 'weekly' },
        { repeat: 'one-time', date: { $gte: todayStr } },
      ],
    }).sort({ status: -1, startTime: 1 });

    // Other skills by this owner
    const otherSkills = await Skill.find({
      owner: skill.owner._id,
      _id: { $ne: skill._id },
      isRemoved: false,
    }).populate('category', 'name').limit(4);

    res.status(200).json({
      skill,
      slots,
      otherSkills,
    });
  } catch (error) {
    next(error);
  }
};

// Get current member's skills
export const getMySkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({ owner: req.user._id, isRemoved: false })
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json(skills);
  } catch (error) {
    next(error);
  }
};

// Get suggested matches for the logged-in member
// Matches members who teach what I want AND want what I teach
export const getSuggestedMatches = async (req, res, next) => {
  try {
    const mySkills = await Skill.find({ owner: req.user._id, isRemoved: false });

    if (mySkills.length === 0) {
      return res.status(200).json([]);
    }

    // Skills I can teach
    const myTeaches = mySkills.map((s) => s.title.toLowerCase().trim());

    // Skills I want to learn
    const myWants = [];
    mySkills.forEach((s) => {
      (s.wantedSkills || []).forEach((w) => {
        if (w && w.trim()) myWants.push(w.toLowerCase().trim());
      });
    });

    if (myWants.length === 0) {
      return res.status(200).json([]);
    }

    // Find other skills matching what I want
    const bannedUsers = await User.find({ isBanned: true }).select('_id');
    const bannedUserIds = bannedUsers.map((u) => u._id);

    // Regex match for any of my wanted skills
    const candidates = await Skill.find({
      owner: { $nin: [...bannedUserIds, req.user._id] },
      isRemoved: false,
      $or: myWants.map((want) => ({ title: { $regex: want, $options: 'i' } })),
    })
      .populate('owner', 'name email photoURL bio')
      .populate('category', 'name');

    // Filter candidates who also want at least one skill I teach
    const mutualMatches = candidates.filter((candidate) => {
      const candidateWants = (candidate.wantedSkills || []).map((w) => w.toLowerCase().trim());
      const hasMutual = candidateWants.some((cw) =>
        myTeaches.some((mt) => cw.includes(mt) || mt.includes(cw))
      );
      return hasMutual;
    });

    // If mutual matches found, return them; otherwise return best one-way matches
    const result = mutualMatches.length > 0 ? mutualMatches : candidates.slice(0, 4);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// Create a new skill
export const createSkill = async (req, res, next) => {
  try {
    const {
      title,
      category,
      customCategory,
      level,
      teachingMode,
      experience,
      portfolioLink,
      description,
      wantedSkills,
    } = req.body;

    if (!title || (!category && !customCategory?.trim()) || !level || !teachingMode || !description) {
      return res.status(400).json({
        message: 'Title, academic domain, level, teaching mode, and description are required.',
      });
    }

    if (!['Online', 'In-Person'].includes(teachingMode)) {
      return res.status(400).json({ message: 'Teaching mode must be either Online or In-Person.' });
    }

    const resolvedCategoryId = await resolveCategoryId(category, customCategory);

    const parsedWanted = Array.isArray(wantedSkills)
      ? wantedSkills.map((s) => s.trim()).filter(Boolean)
      : typeof wantedSkills === 'string'
      ? wantedSkills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const skill = await Skill.create({
      owner: req.user._id,
      title: title.trim(),
      category: resolvedCategoryId,
      level,
      teachingMode,
      experience: experience ? experience.trim() : '',
      portfolioLink: portfolioLink ? portfolioLink.trim() : '',
      description: description.trim(),
      wantedSkills: parsedWanted,
    });

    const populated = await Skill.findById(skill._id).populate('category', 'name');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// Update skill
export const updateSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      category,
      customCategory,
      level,
      teachingMode,
      experience,
      portfolioLink,
      description,
      wantedSkills,
    } = req.body;

    const skill = await Skill.findOne({ _id: id, owner: req.user._id, isRemoved: false });
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found or access denied.' });
    }

    if (title) skill.title = title.trim();
    if (customCategory?.trim() || category) {
      skill.category = await resolveCategoryId(category, customCategory);
    }
    if (level) skill.level = level;
    if (teachingMode) {
      if (!['Online', 'In-Person'].includes(teachingMode)) {
        return res.status(400).json({ message: 'Teaching mode must be either Online or In-Person.' });
      }
      skill.teachingMode = teachingMode;
    }
    if (experience !== undefined) skill.experience = experience.trim();
    if (portfolioLink !== undefined) skill.portfolioLink = portfolioLink.trim();
    if (description) skill.description = description.trim();
    if (wantedSkills !== undefined) {
      skill.wantedSkills = Array.isArray(wantedSkills)
        ? wantedSkills.map((s) => s.trim()).filter(Boolean)
        : typeof wantedSkills === 'string'
        ? wantedSkills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    }

    await skill.save();
    const updated = await Skill.findById(skill._id).populate('category', 'name');
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

// Delete skill
export const deleteSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const skill = await Skill.findOne({ _id: id, owner: req.user._id });

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found or access denied.' });
    }

    skill.isRemoved = true;
    await skill.save();

    res.status(200).json({ message: 'Skill deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
