import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    days: [
      {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      },
    ],
    date: {
      type: String, // YYYY-MM-DD for one-time slots
      default: null,
    },
    startTime: {
      type: String, // HH:mm format e.g. "18:00"
      required: true,
    },
    endTime: {
      type: String, // HH:mm format e.g. "20:00"
      required: true,
    },
    repeat: {
      type: String,
      enum: ['weekly', 'one-time'],
      default: 'weekly',
    },
    status: {
      type: String,
      enum: ['free', 'booked'],
      default: 'free',
      index: true,
    },
    bookedDays: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Slot = mongoose.model('Slot', slotSchema);
