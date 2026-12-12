import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

async function check() {
  try {
    const conn = await connectDB();
    await conn.connection.db.admin().ping();
    console.log('MongoDB Atlas ping succeeded!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('MongoDB Atlas connection check failed:', err.message);
    process.exit(1);
  }
}

check();
