import mongoose from 'mongoose';

/**
 * Private Available & Upcoming Works Board item.
 * Strictly accessible ONLY to the 3 team admin accounts via /api/admin/works.
 */
const workBoardItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Work item title is required'],
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      enum: ['available', 'upcoming'],
      required: true,
      default: 'available',
    },
    summary: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1500,
    },
    clientHint: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    statusLabel: {
      type: String,
      trim: true,
      default: 'Open',
      maxlength: 60,
    },
    timeline: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    estimatedBudget: {
      type: String,
      trim: true,
      default: '',
      maxlength: 60,
    },
    tags: {
      type: [String],
      default: [],
    },
    assignedMembers: {
      type: [String],
      default: [],
    },
    adminOnly: {
      type: Boolean,
      default: true,
      immutable: true,
    },
  },
  { timestamps: true }
);

const WorkBoardItem = mongoose.model('WorkBoardItem', workBoardItemSchema);

export default WorkBoardItem;
