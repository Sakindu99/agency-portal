import mongoose from 'mongoose';

const portfolioItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Portfolio title is required'],
      trim: true,
      maxlength: 120,
    },
    summary: {
      type: String,
      required: [true, 'Portfolio summary is required'],
      trim: true,
      maxlength: 600,
    },
    category: {
      type: String,
      required: true,
      enum: ['Web App', 'E-Commerce', 'SaaS Dashboard', 'Brand Website', 'Other'],
      default: 'Web App',
    },
    clientType: {
      type: String,
      trim: true,
      default: 'Client Project',
    },
    techStack: {
      type: [String],
      default: [],
    },
    accentGradient: {
      type: String,
      default: 'from-indigo-500/25 via-cyan-500/20 to-purple-500/25',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    liveUrl: {
      type: String,
      trim: true,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const PortfolioItem = mongoose.model('PortfolioItem', portfolioItemSchema);

export default PortfolioItem;
