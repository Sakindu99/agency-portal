import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Your name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'A valid email is required'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    projectType: {
      type: String,
      required: [true, 'Project type is required'],
      trim: true,
      maxlength: 80,
    },
    budgetRange: {
      type: String,
      trim: true,
      default: 'To be discussed',
      maxlength: 60,
    },
    timeline: {
      type: String,
      trim: true,
      default: 'Flexible',
      maxlength: 60,
    },
    message: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      minlength: [10, 'Please include at least 10 characters about your project'],
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'converted'],
      default: 'new',
    },
  },
  { timestamps: true }
);

const Inquiry = mongoose.model('Inquiry', inquirySchema);

export default Inquiry;
