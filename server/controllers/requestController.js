import { SwapRequest } from '../models/SwapRequest.js';
import { Slot } from '../models/Slot.js';
import { Skill } from '../models/Skill.js';
import { User } from '../models/User.js';

// Create swap request
export const createSwapRequest = async (req, res, next) => {
  try {
    const { to, offeredSkill, wantedSkill, slot: slotId, day, message } = req.body;

    if (!to || !offeredSkill || !wantedSkill || !slotId || !day) {
      return res.status(400).json({
        message: 'Missing required fields: to, offeredSkill, wantedSkill, slot, and day are required.',
      });
    }

    if (to.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot initiate a swap request with yourself.' });
    }

    // Verify recipient user
    const recipient = await User.findById(to);
    if (!recipient || recipient.isBanned) {
      return res.status(404).json({ message: 'The recipient is not available for swaps.' });
    }

    // Verify offered skill belongs to requester
    const mySkill = await Skill.findOne({ _id: offeredSkill, owner: req.user._id, isRemoved: false });
    if (!mySkill) {
      return res.status(400).json({ message: 'The offered skill must be an active skill that you teach.' });
    }

    // Verify wanted skill belongs to recipient
    const theirSkill = await Skill.findOne({ _id: wantedSkill, owner: to, isRemoved: false });
    if (!theirSkill) {
      return res.status(400).json({ message: 'The requested skill is no longer available.' });
    }

    // Verify slot belongs to recipient and requested day is free
    const slot = await Slot.findOne({ _id: slotId, user: to });
    if (!slot) {
      return res.status(404).json({ message: 'The requested availability slot does not exist.' });
    }
    if (slot.status === 'booked' || (slot.bookedDays || []).includes(day)) {
      return res.status(400).json({ message: 'This day/time slot has already been booked. Please choose another.' });
    }

    // Check if an identical pending request already exists
    const existingPending = await SwapRequest.findOne({
      from: req.user._id,
      to,
      slot: slotId,
      status: 'pending',
    });
    if (existingPending) {
      return res.status(400).json({ message: 'You already have a pending request for this slot.' });
    }

    const swapRequest = await SwapRequest.create({
      from: req.user._id,
      to,
      offeredSkill,
      wantedSkill,
      slot: slotId,
      day,
      message: message || '',
      status: 'pending',
    });

    const populated = await SwapRequest.findById(swapRequest._id)
      .populate('from', 'name email photoURL')
      .populate('to', 'name email photoURL')
      .populate('offeredSkill', 'title level')
      .populate('wantedSkill', 'title level')
      .populate('slot');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// Get requests (both incoming and outgoing for current member)
export const getMyRequests = async (req, res, next) => {
  try {
    const { type } = req.query; // 'incoming' or 'outgoing' or all

    let query = {};
    if (type === 'incoming') {
      query.to = req.user._id;
    } else if (type === 'outgoing') {
      query.from = req.user._id;
    } else {
      query.$or = [{ from: req.user._id }, { to: req.user._id }];
    }

    const requests = await SwapRequest.find(query)
      .populate('from', 'name email photoURL bio')
      .populate('to', 'name email photoURL bio')
      .populate('offeredSkill', 'title level category')
      .populate('wantedSkill', 'title level category')
      .populate('slot')
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

// Update request status (accept, reject, cancel, complete)
export const updateRequestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['accepted', 'rejected', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status update.' });
    }

    const swapRequest = await SwapRequest.findById(id);
    if (!swapRequest) {
      return res.status(404).json({ message: 'Swap request not found.' });
    }

    const isRecipient = swapRequest.to.toString() === req.user._id.toString();
    const isSender = swapRequest.from.toString() === req.user._id.toString();

    if (!isRecipient && !isSender) {
      return res.status(403).json({ message: 'Not authorized to modify this swap request.' });
    }

    // Authorization checks based on status
    if (status === 'accepted' || status === 'rejected') {
      if (!isRecipient) {
        return res.status(403).json({ message: 'Only the recipient can accept or reject this request.' });
      }
      if (swapRequest.status !== 'pending') {
        return res.status(400).json({ message: `Cannot change status from ${swapRequest.status} to ${status}.` });
      }
    }

    if (status === 'cancelled') {
      if (swapRequest.status === 'completed' || swapRequest.status === 'cancelled') {
        return res.status(400).json({ message: 'Cannot cancel a session that is already finished or cancelled.' });
      }
    }

    if (status === 'completed') {
      if (swapRequest.status !== 'accepted') {
        return res.status(400).json({ message: 'Only accepted swaps can be marked as completed.' });
      }
    }

    // Handle Slot status & per-day booking changes
    const slotDoc = await Slot.findById(swapRequest.slot);
    if (slotDoc) {
      if (status === 'accepted') {
        if (slotDoc.repeat === 'weekly') {
          const bookedSet = new Set(slotDoc.bookedDays || []);
          bookedSet.add(swapRequest.day);
          slotDoc.bookedDays = Array.from(bookedSet);
          slotDoc.status =
            slotDoc.bookedDays.length >= (slotDoc.days || []).length ? 'booked' : 'free';
        } else {
          slotDoc.status = 'booked';
        }
        await slotDoc.save();
      } else if (status === 'cancelled' || status === 'rejected') {
        if (swapRequest.status === 'accepted') {
          slotDoc.bookedDays = (slotDoc.bookedDays || []).filter((d) => d !== swapRequest.day);
          slotDoc.status = 'free';
          await slotDoc.save();
        }
      } else if (status === 'completed') {
        // Weekly recurring slots reopen that day for future weeks after completion;
        // one-time slots remain booked since that specific date has been used.
        if (slotDoc.repeat === 'weekly') {
          slotDoc.bookedDays = (slotDoc.bookedDays || []).filter((d) => d !== swapRequest.day);
          slotDoc.status = 'free';
          await slotDoc.save();
        }
      }
    }

    swapRequest.status = status;
    await swapRequest.save();

    const updated = await SwapRequest.findById(id)
      .populate('from', 'name email photoURL')
      .populate('to', 'name email photoURL')
      .populate('offeredSkill', 'title level')
      .populate('wantedSkill', 'title level')
      .populate('slot');

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};
