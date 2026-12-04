import { Slot } from '../models/Slot.js';
import { SwapRequest } from '../models/SwapRequest.js';
import { checkSlotOverlap } from '../utils/slotValidator.js';

// Get current member's slots
export const getMySlots = async (req, res, next) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    // Find slots; hide past one-time slots
    const slots = await Slot.find({
      user: req.user._id,
      $or: [
        { repeat: 'weekly' },
        { repeat: 'one-time', date: { $gte: todayStr } },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json(slots);
  } catch (error) {
    next(error);
  }
};

// Create a new availability slot with overlap validation
export const createSlot = async (req, res, next) => {
  try {
    const { days, date, startTime, endTime, repeat } = req.body;

    if (!startTime || !endTime) {
      return res.status(400).json({ message: 'Start time and end time are required.' });
    }

    if (repeat === 'weekly' && (!days || days.length === 0)) {
      return res.status(400).json({ message: 'At least one day of the week must be selected for weekly slots.' });
    }

    if (repeat === 'one-time' && !date) {
      return res.status(400).json({ message: 'A valid date is required for one-time slots.' });
    }

    // Check if one-time date is in the past
    if (repeat === 'one-time' && date) {
      const todayStr = new Date().toISOString().split('T')[0];
      if (date < todayStr) {
        return res.status(400).json({ message: 'Cannot schedule availability in the past.' });
      }
    }

    // Fetch existing slots for current user to check overlaps
    const existingSlots = await Slot.find({ user: req.user._id });
    const overlapResult = checkSlotOverlap(
      { days, date, startTime, endTime, repeat },
      existingSlots
    );

    if (overlapResult.hasOverlap) {
      return res.status(400).json({
        message: overlapResult.message || 'Slot overlaps with an existing availability window.',
      });
    }

    const newSlot = await Slot.create({
      user: req.user._id,
      days: repeat === 'weekly' ? days : [],
      date: repeat === 'one-time' ? date : null,
      startTime,
      endTime,
      repeat: repeat || 'weekly',
      status: 'free',
    });

    res.status(201).json(newSlot);
  } catch (error) {
    next(error);
  }
};

// Delete a slot
export const deleteSlot = async (req, res, next) => {
  try {
    const { id } = req.params;
    const slot = await Slot.findOne({ _id: id, user: req.user._id });

    if (!slot) {
      return res.status(404).json({ message: 'Slot not found or access denied.' });
    }

    if (slot.status === 'booked') {
      const activeSwap = await SwapRequest.findOne({ slot: id, status: 'accepted' });
      if (activeSwap) {
        return res.status(400).json({
          message: 'Cannot delete a slot that is currently booked in an active swap.',
        });
      }
    }

    await Slot.findByIdAndDelete(id);
    res.status(200).json({ message: 'Slot deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
