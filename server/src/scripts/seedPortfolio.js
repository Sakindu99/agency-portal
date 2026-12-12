import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import PortfolioItem from '../models/PortfolioItem.js';

const SAMPLE_PORTFOLIO = [
  {
    title: 'PulseCommerce Storefront & Admin',
    summary:
      'High-speed custom e-commerce platform with real-time inventory sync, order tracking, and mobile-first checkout experience.',
    category: 'E-Commerce',
    clientType: 'Retail Brand',
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    accentGradient: 'from-indigo-500/30 via-blue-500/20 to-cyan-500/30',
    liveUrl: '',
    featured: true,
    isPublished: true,
    sortOrder: 1,
  },
  {
    title: 'MetricFlow Analytics Hub',
    summary:
      'Multi-role SaaS operations dashboard featuring custom KPI charts, role-based access control, and automated reporting exports.',
    category: 'SaaS Dashboard',
    clientType: 'B2B Startup',
    techStack: ['React', 'Express', 'MongoDB', 'JWT Auth', 'REST API'],
    accentGradient: 'from-purple-500/30 via-indigo-500/20 to-sky-500/25',
    liveUrl: '',
    featured: true,
    isPublished: true,
    sortOrder: 2,
  },
  {
    title: 'BookingDeck Service Platform',
    summary:
      'End-to-end appointment scheduling and service management web app with automated reminders and client status updates.',
    category: 'Web App',
    clientType: 'Service Business',
    techStack: ['MERN Stack', 'Tailwind CSS', 'Vite', 'Role Access'],
    accentGradient: 'from-emerald-500/25 via-teal-500/20 to-cyan-500/30',
    liveUrl: '',
    featured: true,
    isPublished: true,
    sortOrder: 3,
  },
  {
    title: 'Vertex Creative Studio Site',
    summary:
      'Sleek dark/light portfolio and lead-capture agency website engineered for instant page loads and clean brand storytelling.',
    category: 'Brand Website',
    clientType: 'Creative Agency',
    techStack: ['React', 'Tailwind CSS', 'Responsive UI', 'SEO'],
    accentGradient: 'from-amber-500/25 via-rose-500/20 to-indigo-500/25',
    liveUrl: '',
    featured: false,
    isPublished: true,
    sortOrder: 4,
  },
];

async function seedPortfolio() {
  try {
    await connectDB();
    const existingCount = await PortfolioItem.countDocuments();

    if (existingCount > 0) {
      console.log(`Portfolio already has ${existingCount} item(s). Skipping sample seed.`);
    } else {
      await PortfolioItem.insertMany(SAMPLE_PORTFOLIO);
      console.log(`Seeded ${SAMPLE_PORTFOLIO.length} sample portfolio items.`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed portfolio:', err.message);
    process.exit(1);
  }
}

seedPortfolio();
