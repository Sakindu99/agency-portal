import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'done'],
      default: 'pending',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true }
);

const projectUpdateSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    previewUrl: {
      type: String,
      trim: true,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 3000,
    },
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
      maxlength: 100,
    },
    clientEmail: {
      type: String,
      required: [true, 'Client email is required'],
      trim: true,
      lowercase: true,
      index: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid client email'],
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    status: {
      type: String,
      enum: ['discovery', 'design', 'development', 'testing', 'completed'],
      default: 'discovery',
    },
    progressPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    milestones: {
      type: [milestoneSchema],
      default: [],
    },
    updates: {
      type: [projectUpdateSchema],
      default: [],
    },
    payment: {
      totalAmount: { type: Number, min: 0, default: 0 },
      amountPaid: { type: Number, min: 0, default: 0 },
      currency: { type: String, trim: true, default: 'USD', maxlength: 10 },
      status: {
        type: String,
        enum: ['unpaid', 'partial', 'paid'],
        default: 'unpaid',
      },
      paymentLink: { type: String, trim: true, default: '' },
      note: {
        type: String,
        trim: true,
        default: 'Payment provider link will be shared here once ready.',
        maxlength: 300,
      },
    },
    dueDate: {
      type: Date,
      default: null,
    },
    assignedMembers: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const Project = mongoose.model('Project', projectSchema);

export default Project;
