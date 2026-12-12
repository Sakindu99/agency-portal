import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Project from '../models/Project.js';
import { requireAuth, signToken } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * Links any projects matching the client's lowercase email to their User._id.
 */
async function linkProjectsForClient(user) {
  if (user.role !== 'client') return 0;
  const result = await Project.updateMany(
    { clientEmail: user.email.toLowerCase(), clientId: null },
    { $set: { clientId: user._id } }
  );
  return result.modifiedCount || 0;
}

// POST /api/auth/register — Client self-registration ONLY (role hardcoded to 'client')
router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body || {};

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and password are required.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please log in instead.',
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);

    // Security guarantee: public registration NEVER allows creating an admin
    const user = await User.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'client',
    });

    const linkedProjectsCount = await linkProjectsForClient(user);
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message:
        linkedProjectsCount > 0
          ? `Account created and linked to ${linkedProjectsCount} project(s)!`
          : 'Client account created successfully.',
      token,
      user: user.toSafeJSON(),
      linkedProjectsCount,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const firstMsg = Object.values(err.errors)[0]?.message || 'Invalid registration data.';
      return res.status(400).json({ success: false, message: firstMsg });
    }
    return next(err);
  }
});

// POST /api/auth/login — Works for both Clients and the 3 Team Admins
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Also link any newly created projects assigned to this client's email
    await linkProjectsForClient(user);

    const token = signToken(user);

    return res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me — Returns currently authenticated user profile
router.get('/me', requireAuth, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;
