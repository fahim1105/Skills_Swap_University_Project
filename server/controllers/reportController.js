import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { Skill } from '../models/Skill.js';

// Member submits a report
export const createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason } = req.body;

    if (!targetType || !targetId || !reason || !reason.trim()) {
      return res.status(400).json({ message: 'Target type, target ID, and a valid reason are required.' });
    }

    if (!['skill', 'user'].includes(targetType)) {
      return res.status(400).json({ message: 'Target type must be either skill or user.' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetId,
      reason: reason.trim(),
      status: 'open',
    });

    res.status(201).json({ message: 'Thank you. Your report has been submitted for administrative review.', report });
  } catch (error) {
    next(error);
  }
};

// Admin lists reports
export const getReports = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && ['open', 'dismissed', 'actioned'].includes(status)) {
      query.status = status;
    }

    const reports = await Report.find(query)
      .populate('reporter', 'name email photoURL')
      .sort({ createdAt: -1 });

    // Populate target entity details manually based on targetType
    const populatedReports = await Promise.all(
      reports.map(async (rep) => {
        const obj = rep.toObject();
        if (rep.targetType === 'user') {
          obj.targetDetails = await User.findById(rep.targetId).select('name email isBanned photoURL');
        } else if (rep.targetType === 'skill') {
          obj.targetDetails = await Skill.findById(rep.targetId)
            .populate('owner', 'name email')
            .select('title isRemoved description owner');
        }
        return obj;
      })
    );

    res.status(200).json(populatedReports);
  } catch (error) {
    next(error);
  }
};

// Admin resolves/actions a report
export const actionReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, actionTaken } = req.body; // action: 'dismiss' | 'ban_user' | 'remove_skill'

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    if (action === 'dismiss') {
      report.status = 'dismissed';
      report.actionTaken = actionTaken || 'Report dismissed with no action required.';
    } else if (action === 'ban_user') {
      report.status = 'actioned';
      report.actionTaken = actionTaken || 'User account suspended by administrator.';
      
      const userIdToBan = report.targetType === 'user'
        ? report.targetId
        : (await Skill.findById(report.targetId))?.owner;

      if (userIdToBan) {
        await User.findByIdAndUpdate(userIdToBan, { isBanned: true });
      }
    } else if (action === 'remove_skill') {
      report.status = 'actioned';
      report.actionTaken = actionTaken || 'Skill removed from public listings.';

      if (report.targetType === 'skill') {
        await Skill.findByIdAndUpdate(report.targetId, { isRemoved: true });
      }
    } else {
      return res.status(400).json({ message: 'Invalid moderation action specified.' });
    }

    await report.save();
    res.status(200).json({ message: 'Report status updated successfully.', report });
  } catch (error) {
    next(error);
  }
};
