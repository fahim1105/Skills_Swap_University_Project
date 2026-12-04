import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      required: true,
    },
    teachingMode: {
      type: String,
      enum: ['Online', 'In-Person'],
      default: 'Online',
      required: true,
    },
    experience: {
      type: String,
      default: '',
      trim: true,
    },
    portfolioLink: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    wantedSkills: [
      {
        type: String,
        trim: true,
      },
    ],
    isRemoved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Text search index for title and description
skillSchema.index({ title: 'text', description: 'text' });

export const Skill = mongoose.model('Skill', skillSchema);
