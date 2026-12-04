import { Message } from '../models/Message.js';
import { SwapRequest } from '../models/SwapRequest.js';

// Get chat threads for current user (accepted, completed, and cancelled swaps that have prior messages)
export const getChatThreads = async (req, res, next) => {
  try {
    const swaps = await SwapRequest.find({
      $or: [{ from: req.user._id }, { to: req.user._id }],
      status: { $in: ['accepted', 'completed', 'cancelled'] },
    })
      .populate('from', 'name email photoURL bio')
      .populate('to', 'name email photoURL bio')
      .populate('offeredSkill', 'title level category')
      .populate('wantedSkill', 'title level category')
      .populate('slot')
      .sort({ updatedAt: -1 });

    const cancelledIds = swaps
      .filter((s) => s.status === 'cancelled')
      .map((s) => s._id);

    let cancelledWithMessages = new Set();
    if (cancelledIds.length > 0) {
      const idsWithMsgs = await Message.distinct('swapRequest', {
        swapRequest: { $in: cancelledIds },
      });
      cancelledWithMessages = new Set(idsWithMsgs.map((id) => id.toString()));
    }

    const visibleThreads = swaps.filter(
      (s) => s.status !== 'cancelled' || cancelledWithMessages.has(s._id.toString())
    );

    res.status(200).json(visibleThreads);
  } catch (error) {
    next(error);
  }
};

// Get messages for a swap request
export const getMessages = async (req, res, next) => {
  try {
    const { swapRequestId } = req.params;

    const swap = await SwapRequest.findById(swapRequestId);
    if (!swap) {
      return res.status(404).json({ message: 'Swap session not found.' });
    }

    const isParticipant =
      swap.from.toString() === req.user._id.toString() ||
      swap.to.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied to this conversation.' });
    }

    const messages = await Message.find({ swapRequest: swapRequestId })
      .populate('sender', 'name photoURL email')
      .sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    next(error);
  }
};

// Send a message in a swap session
export const sendMessage = async (req, res, next) => {
  try {
    const { swapRequestId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text cannot be empty.' });
    }

    const swap = await SwapRequest.findById(swapRequestId);
    if (!swap) {
      return res.status(404).json({ message: 'Swap session not found.' });
    }

    const isParticipant =
      swap.from.toString() === req.user._id.toString() ||
      swap.to.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: 'You are not a participant in this swap session.' });
    }

    if (swap.status !== 'accepted') {
      const msg =
        swap.status === 'completed'
          ? 'This session is completed. Chat is now read-only.'
          : swap.status === 'cancelled'
          ? 'This session has been cancelled. Chat is now read-only.'
          : 'Chat is only active for accepted swap sessions.';
      return res.status(400).json({ message: msg });
    }

    const message = await Message.create({
      swapRequest: swapRequestId,
      sender: req.user._id,
      text: text.trim(),
    });

    const populated = await Message.findById(message._id).populate('sender', 'name photoURL email');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};
