import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

/**
 * Seeds the 3 team member admin accounts safely (idempotent).
 * Customize emails/names here or via SEED_ADMIN_PASSWORD in backend/.env anytime.
 */
const DEFAULT_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';

const TEAM_ADMINS = [
  {
    fullName: 'Member One',
    email: 'admin1@studio.local',
    title: 'Full-Stack Lead & Architect',
  },
  {
    fullName: 'Member Two',
    email: 'admin2@studio.local',
    title: 'Frontend & UI/UX Engineer',
  },
  {
    fullName: 'Member Three',
    email: 'admin3@studio.local',
    title: 'Full-Stack & Product Engineer',
  },
];

async function seedAdmins() {
  try {
    await connectDB();

    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 12);

    for (const admin of TEAM_ADMINS) {
      const existing = await User.findOne({ email: admin.email });
      if (existing) {
        if (existing.role !== 'admin') {
          existing.role = 'admin';
          existing.title = admin.title;
          await existing.save();
          console.log(`Promoted existing account to admin: ${admin.email}`);
        } else {
          console.log(`Admin already exists: ${admin.email}`);
        }
      } else {
        await User.create({
          fullName: admin.fullName,
          email: admin.email,
          passwordHash,
          role: 'admin',
          title: admin.title,
        });
        console.log(`Created admin account: ${admin.email}`);
      }
    }

    console.log('\n3 Team Admin Accounts Ready (default dev password: see SEED_ADMIN_PASSWORD or Admin@1234).');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed team admins:', err.message);
    process.exit(1);
  }
}

seedAdmins();
